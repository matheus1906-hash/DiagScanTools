using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace DiagScanTools;

/// <summary>
/// Atualização pelo próprio app: consulta o último lançamento no GitHub, baixa o .exe novo,
/// confere o SHA-256 publicado no mesmo lançamento, troca o executável e reinicia.
/// Só fala com hosts fixos do GitHub, por HTTPS.
/// </summary>
internal sealed partial class Updater
{
    public const string Repo = "matheus1906-hash/DiagScanTools";
    public const string ReleasesPage = "https://github.com/" + Repo + "/releases/latest";
    private const string LatestApi = "https://api.github.com/repos/" + Repo + "/releases/latest";
    private const long MaxExeBytes = 400L * 1024 * 1024;

    private static readonly HashSet<string> AllowedHosts = new(StringComparer.OrdinalIgnoreCase)
    {
        "api.github.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com",
    };

    public sealed record Release(Version Version, string Tag, string Notes, Uri ExeUrl, Uri ShaUrl, long Size);

    private readonly HttpClient _http;
    private Release? _latest;

    public Updater()
    {
        var handler = new SocketsHttpHandler
        {
            AllowAutoRedirect = false,
            AutomaticDecompression = DecompressionMethods.All,
            ConnectTimeout = TimeSpan.FromSeconds(15),
            SslOptions = { EnabledSslProtocols = System.Security.Authentication.SslProtocols.Tls12 | System.Security.Authentication.SslProtocols.Tls13 },
        };
        _http = new HttpClient(handler) { Timeout = Timeout.InfiniteTimeSpan };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd("DiagScanTools-Updater/" + Current.ToString(3));
    }

    public static Version Current => typeof(Updater).Assembly.GetName().Version ?? new Version(0, 0, 0);

    [GeneratedRegex(@"^v?(\d+)\.(\d+)\.(\d+)$", RegexOptions.CultureInvariant)]
    private static partial Regex TagRegex();

    /// <summary>Último lançamento publicado, ou null se não houver um mais novo que esta versão.</summary>
    public async Task<Release?> CheckAsync(CancellationToken ct)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(TimeSpan.FromSeconds(20));
        using var resp = await SendAsync(new Uri(LatestApi), cts.Token, "application/vnd.github+json").ConfigureAwait(false);
        if (resp.StatusCode != HttpStatusCode.OK) return null;
        await using var s = await resp.Content.ReadAsStreamAsync(cts.Token).ConfigureAwait(false);
        using var doc = await JsonDocument.ParseAsync(s, new JsonDocumentOptions { MaxDepth = 16 }, cts.Token).ConfigureAwait(false);
        var root = doc.RootElement;
        if (root.TryGetProperty("draft", out var d) && d.GetBoolean()) return null;
        if (root.TryGetProperty("prerelease", out var p) && p.GetBoolean()) return null;
        var tag = root.GetProperty("tag_name").GetString() ?? "";
        var m = TagRegex().Match(tag);
        if (!m.Success) return null;
        var ver = new Version(int.Parse(m.Groups[1].Value), int.Parse(m.Groups[2].Value), int.Parse(m.Groups[3].Value));
        Uri? exe = null, sha = null;
        long size = 0;
        foreach (var a in root.GetProperty("assets").EnumerateArray())
        {
            var name = a.GetProperty("name").GetString();
            var url = a.GetProperty("browser_download_url").GetString();
            if (url is null || !Uri.TryCreate(url, UriKind.Absolute, out var u) || u.Scheme != Uri.UriSchemeHttps || !AllowedHosts.Contains(u.Host)) continue;
            if (name == "DiagScanTools.exe") { exe = u; size = a.GetProperty("size").GetInt64(); }
            else if (name == "SHA256.txt") sha = u;
        }
        if (exe is null || sha is null || size <= 0 || size > MaxExeBytes) return null;
        var notes = root.TryGetProperty("body", out var b) ? b.GetString() ?? "" : "";
        _latest = new Release(ver, tag, notes.Length > 4000 ? notes[..4000] : notes, exe, sha, size);
        return ver > Current ? _latest : null;
    }

    /// <summary>Baixa, confere e instala. Devolve o caminho do executável novo, pronto para iniciar.</summary>
    public async Task<string> DownloadAndInstallAsync(Action<long, long> progress, CancellationToken ct)
    {
        var rel = _latest ?? await CheckAsync(ct).ConfigureAwait(false) ?? throw new UserFacingException("Não há versão nova para instalar.");
        if (rel.Version <= Current) throw new UserFacingException("Você já está na versão mais recente.");

        var exe = Environment.ProcessPath ?? throw new UserFacingException("Não foi possível localizar o programa.");
        var dir = Path.GetDirectoryName(exe)!;
        var part = Path.Combine(dir, "DiagScanTools.update.part");
        var old = Path.Combine(dir, "DiagScanTools.old.exe");

        // SHA-256 publicado junto do lançamento.
        string want;
        using (var r = await SendAsync(rel.ShaUrl, ct).ConfigureAwait(false))
        {
            if (r.StatusCode != HttpStatusCode.OK) throw new UserFacingException("Não foi possível baixar a conferência da atualização.");
            var txt = await r.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
            want = txt.Trim().Split((char[])[' ', '\t', '\r', '\n'], 2)[0].ToLowerInvariant();
            if (want.Length != 64 || want.Any(c => !Uri.IsHexDigit(c))) throw new UserFacingException("Conferência da atualização inválida.");
        }

        try
        {
            using var resp = await SendAsync(rel.ExeUrl, ct).ConfigureAwait(false);
            if (resp.StatusCode != HttpStatusCode.OK) throw new UserFacingException("Não foi possível baixar a atualização.");
            var total = resp.Content.Headers.ContentLength ?? rel.Size;
            if (total > MaxExeBytes) throw new UserFacingException("Atualização com tamanho inesperado.");
            using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            await using (var src = await resp.Content.ReadAsStreamAsync(ct).ConfigureAwait(false))
            await using (var dst = new FileStream(part, FileMode.Create, FileAccess.Write, FileShare.None, 1 << 16, true))
            {
                var buf = new byte[1 << 16];
                long done = 0, lastReport = 0;
                int n;
                while ((n = await src.ReadAsync(buf, ct).ConfigureAwait(false)) > 0)
                {
                    done += n;
                    if (done > MaxExeBytes) throw new UserFacingException("Atualização com tamanho inesperado.");
                    sha.AppendData(buf, 0, n);
                    await dst.WriteAsync(buf.AsMemory(0, n), ct).ConfigureAwait(false);
                    if (done - lastReport > 512 * 1024) { progress(done, total); lastReport = done; }
                }
                progress(done, total);
            }
            if (Convert.ToHexString(sha.GetHashAndReset()).ToLowerInvariant() != want)
                throw new UserFacingException("A atualização baixada não confere (SHA-256). Nada foi alterado.");
            using (var f = File.OpenRead(part))
            {
                Span<byte> mz = stackalloc byte[2];
                if (f.Read(mz) != 2 || mz[0] != (byte)'M' || mz[1] != (byte)'Z') throw new UserFacingException("Arquivo de atualização inválido.");
            }

            // Windows deixa renomear o .exe em uso: o atual vira .old e o novo assume o nome original.
            File.Move(exe, old, overwrite: true);
            try { File.Move(part, exe); }
            catch { File.Move(old, exe, overwrite: true); throw; }
            return exe;
        }
        catch (UnauthorizedAccessException)
        {
            throw new UserFacingException("A pasta onde o programa está não permite gravação. Mova o DiagScanTools.exe para Documentos ou Área de Trabalho, ou baixe a versão nova pelo GitHub.");
        }
        finally
        {
            try { if (File.Exists(part)) File.Delete(part); } catch (IOException) { }
        }
    }

    /// <summary>Inicia o executável novo e avisa a ele qual processo esperar fechar.</summary>
    public static void Restart(string exe)
    {
        Process.Start(new ProcessStartInfo(exe) { UseShellExecute = false, ArgumentList = { "--after-update", Environment.ProcessId.ToString() } });
    }

    /// <summary>Na inicialização: espera a versão antiga fechar e apaga o .old.</summary>
    public static bool AfterUpdate(string[] args)
    {
        var updated = false;
        if (args.Length == 2 && args[0] == "--after-update" && int.TryParse(args[1], out var pid))
        {
            updated = true;
            try { using var p = Process.GetProcessById(pid); p.WaitForExit(15000); } catch (ArgumentException) { }
        }
        try
        {
            var dir = Path.GetDirectoryName(Environment.ProcessPath ?? "");
            if (!string.IsNullOrEmpty(dir))
            {
                var old = Path.Combine(dir, "DiagScanTools.old.exe");
                if (File.Exists(old)) File.Delete(old);
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
        return updated;
    }

    private async Task<HttpResponseMessage> SendAsync(Uri url, CancellationToken ct, string accept = "*/*")
    {
        for (int hop = 0; hop < 6; hop++)
        {
            if (url.Scheme != Uri.UriSchemeHttps || !AllowedHosts.Contains(url.Host))
                throw new UserFacingException("Endereço de atualização não permitido.");
            using var req = new HttpRequestMessage(HttpMethod.Get, url);
            req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue(accept));
            var resp = await _http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct).ConfigureAwait(false);
            if ((int)resp.StatusCode is >= 300 and < 400 && resp.Headers.Location is { } loc)
            {
                url = loc.IsAbsoluteUri ? loc : new Uri(url, loc);
                resp.Dispose();
                continue;
            }
            return resp;
        }
        throw new UserFacingException("Redirecionamentos demais.");
    }
}
