using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Authentication;

namespace DiagScanTools;

/// <summary>
/// Baixa documentos sob demanda e guarda no cache local (%LOCALAPPDATA%\DiagScanTools\docs).
/// Fonte principal: o acervo próprio (release "acervo" do repositório), lido por trecho (HTTP Range) e conferido
/// pelo SHA-256 do índice embutido no .exe. O Google Drive só é usado como reserva para o que ainda não foi copiado.
/// Regras: só HTTPS para hosts fixos, tamanho máximo, assinatura do arquivo conferida,
/// gravação atômica (.part → final) e nunca executa nada.
/// </summary>
internal sealed class DocumentStore : IDisposable
{
    public const long MaxBytes = 600L * 1024 * 1024;

    private static readonly HashSet<string> AllowedHosts = new(StringComparer.OrdinalIgnoreCase)
    {
        "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com",
        "drive.usercontent.google.com", "drive.google.com", "docs.google.com",
    };

    private readonly HttpClient _http;
    private readonly SemaphoreSlim _gate = new(3, 3);
    private readonly ConcurrentDictionary<string, Task<string>> _inflight = new();

    public DocumentStore()
    {
        var handler = new SocketsHttpHandler
        {
            AutomaticDecompression = DecompressionMethods.All,
            AllowAutoRedirect = false,                     // seguimos redirecionamentos manualmente, validando o host
            SslOptions = { EnabledSslProtocols = SslProtocols.Tls12 | SslProtocols.Tls13 },
            PooledConnectionLifetime = TimeSpan.FromMinutes(5),
            ConnectTimeout = TimeSpan.FromSeconds(20),
            UseCookies = true,
        };
        _http = new HttpClient(handler) { Timeout = Timeout.InfiniteTimeSpan };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) DiagScanTools/0.5");
    }

    public static string? CachedPath(string id, string ext)
    {
        var p = AppPaths.DocPath(id, ext);
        return File.Exists(p) ? p : null;
    }

    public Task<string> GetAsync(string id, string ext, Action<long, long>? progress, CancellationToken ct)
    {
        var cached = CachedPath(id, ext);
        if (cached is not null) return Task.FromResult(cached);
        var key = id + ext;
        return _inflight.GetOrAdd(key, _ => RunAndForget(key, id, ext, progress, ct));
    }

    private async Task<string> RunAndForget(string key, string id, string ext, Action<long, long>? progress, CancellationToken ct)
    {
        try { return await DownloadAsync(id, ext, progress, ct).ConfigureAwait(false); }
        finally { _inflight.TryRemove(key, out Task<string>? _); }
    }

    private async Task<string> DownloadAsync(string id, string ext, Action<long, long>? progress, CancellationToken ct)
    {
        await _gate.WaitAsync(ct).ConfigureAwait(false);
        var final = AppPaths.DocPath(id, ext);
        var part = final + "." + Guid.NewGuid().ToString("N")[..8] + ".part";
        try
        {
            var fromAcervo = Acervo.TryGet(id, out var entry);
            if (!fromAcervo && await RefreshIndexAsync(ct).ConfigureAwait(false))
                fromAcervo = Acervo.TryGet(id, out entry);
            var url = fromAcervo
                ? new Uri(Acervo.BaseUrl + entry.Pack)
                : new Uri($"https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t");
            var range = fromAcervo ? new RangeHeaderValue(entry.Offset, entry.Offset + entry.Length - 1) : null;
            using var resp = await SendFollowingAsync(url, range, ct).ConfigureAwait(false);

            if (fromAcervo)
            {
                if (resp.StatusCode != HttpStatusCode.PartialContent)
                    throw new UserFacingException(resp.StatusCode == HttpStatusCode.NotFound
                        ? "Documento não encontrado no acervo. Atualize o app."
                        : "O acervo não respondeu como esperado. Tente de novo em instantes.");
            }
            else if (resp.StatusCode == HttpStatusCode.NotFound)
                throw new UserFacingException("Arquivo não encontrado no Drive (pode ter sido removido ou renomeado). Atualize o acervo.");
            if ((int)resp.StatusCode == 429 || resp.StatusCode == HttpStatusCode.Forbidden)
                throw new UserFacingException("Este arquivo atingiu o limite de downloads da fonte por enquanto. Tente de novo mais tarde — depois de baixado uma vez, ele fica no computador para sempre.");
            resp.EnsureSuccessStatusCode();

            var mediaType = resp.Content.Headers.ContentType?.MediaType ?? "";
            if (mediaType.StartsWith("text/html", StringComparison.OrdinalIgnoreCase))
                throw new UserFacingException("Este arquivo está temporariamente indisponível na fonte (limite de downloads). Tente de novo mais tarde — depois de baixado uma vez, ele fica no computador para sempre.");

            long? total = fromAcervo ? entry.Length : resp.Content.Headers.ContentLength;
            if (total > MaxBytes) throw new UserFacingException("Arquivo grande demais para o visualizador (limite de 600 MB).");

            using var sha = System.Security.Cryptography.IncrementalHash.CreateHash(System.Security.Cryptography.HashAlgorithmName.SHA256);
            await using (var src = await resp.Content.ReadAsStreamAsync(ct).ConfigureAwait(false))
            await using (var dst = new FileStream(part, FileMode.CreateNew, FileAccess.Write, FileShare.None, 1 << 16, FileOptions.Asynchronous))
            {
                var buf = new byte[1 << 16];
                long done = 0; long lastTick = 0;
                int n;
                while ((n = await src.ReadAsync(buf, ct).ConfigureAwait(false)) > 0)
                {
                    done += n;
                    if (done > MaxBytes) throw new UserFacingException("Arquivo excedeu o limite de 600 MB.");
                    sha.AppendData(buf, 0, n);
                    await dst.WriteAsync(buf.AsMemory(0, n), ct).ConfigureAwait(false);
                    var now = Environment.TickCount64;
                    if (now - lastTick > 120) { lastTick = now; progress?.Invoke(done, total ?? -1); }
                }
                progress?.Invoke(done, total ?? done);
            }

            if (fromAcervo && !string.Equals(Convert.ToHexStringLower(sha.GetHashAndReset()), entry.Sha256, StringComparison.Ordinal))
                throw new UserFacingException("O documento recebido não confere com o índice do acervo e foi descartado por segurança.");

            // Confere a assinatura do conteúdo: um "PDF" que não começa com %PDF é descartado.
            var head = new byte[2048];
            int read;
            await using (var fs = File.OpenRead(part)) read = await fs.ReadAsync(head, ct).ConfigureAwait(false);
            if (!FileKinds.MatchesMagic(ext, head.AsSpan(0, read)))
                throw new UserFacingException("O conteúdo baixado não corresponde ao tipo esperado e foi descartado por segurança.");

            File.Move(part, final, overwrite: true);
            return final;
        }
        finally
        {
            try { if (File.Exists(part)) File.Delete(part); } catch { }
            _gate.Release();
        }
    }

    private Task<bool>? _refresh;

    /// <summary>Busca o índice publicado do acervo (no máximo uma vez por sessão) para achar documentos copiados depois do build.</summary>
    public Task<bool> EnsureIndexAsync() => RefreshIndexAsync(CancellationToken.None);

    private Task<bool> RefreshIndexAsync(CancellationToken ct)
    {
        var t = _refresh;
        if (t is null || (t.IsCompleted && !t.Result)) _refresh = t = FetchIndexAsync(ct);
        return t;
    }

    private async Task<bool> FetchIndexAsync(CancellationToken ct)
    {
        try
        {
            using var resp = await SendFollowingAsync(new Uri(Acervo.BaseUrl + "manifest.json"), null, ct).ConfigureAwait(false);
            if (resp.StatusCode != HttpStatusCode.OK || resp.Content.Headers.ContentLength > Acervo.MaxManifestBytes) return false;
            await using var src = await resp.Content.ReadAsStreamAsync(ct).ConfigureAwait(false);
            using var ms = new MemoryStream();
            var buf = new byte[1 << 16];
            int n;
            while ((n = await src.ReadAsync(buf, ct).ConfigureAwait(false)) > 0)
            {
                if (ms.Length + n > Acervo.MaxManifestBytes) return false;
                ms.Write(buf, 0, n);
            }
            return Acervo.Update(ms.ToArray());
        }
        catch (Exception e) when (e is HttpRequestException or IOException or UserFacingException or OperationCanceledException) { return false; }
    }

    private async Task<HttpResponseMessage> SendFollowingAsync(Uri url, RangeHeaderValue? range, CancellationToken ct)
    {
        for (int hop = 0; hop < 6; hop++)
        {
            if (url.Scheme != Uri.UriSchemeHttps || !IsAllowedHost(url.Host))
                throw new UserFacingException("Redirecionamento para um endereço não permitido foi bloqueado.");
            var req = new HttpRequestMessage(HttpMethod.Get, url);
            req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("*/*"));
            if (range is not null) req.Headers.Range = range;
            var resp = await _http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct).ConfigureAwait(false);
            if ((int)resp.StatusCode is >= 300 and < 400 && resp.Headers.Location is { } loc)
            {
                url = loc.IsAbsoluteUri ? loc : new Uri(url, loc);
                resp.Dispose();
                continue;
            }
            return resp;
        }
        throw new UserFacingException("Muitos redirecionamentos.");
    }

    private static bool IsAllowedHost(string host) =>
        AllowedHosts.Contains(host) || host.EndsWith(".googleusercontent.com", StringComparison.OrdinalIgnoreCase);

    public static (int Count, long Bytes) Stats()
    {
        int c = 0; long b = 0;
        foreach (var f in new DirectoryInfo(AppPaths.Docs).EnumerateFiles())
        {
            if (f.Extension == ".part") continue;
            c++; b += f.Length;
        }
        return (c, b);
    }

    public static IEnumerable<string> CachedIds() =>
        new DirectoryInfo(AppPaths.Docs).EnumerateFiles()
            .Where(f => f.Extension != ".part")
            .Select(f => Path.GetFileNameWithoutExtension(f.Name))
            .Where(AppPaths.IsValidId);

    public static void Clear()
    {
        foreach (var f in Directory.EnumerateFiles(AppPaths.Docs)) { try { File.Delete(f); } catch { } }
    }

    public void Dispose() { _http.Dispose(); _gate.Dispose(); }
}

/// <summary>Erro com mensagem segura para mostrar ao usuário (sem detalhes internos).</summary>
internal sealed class UserFacingException(string message) : Exception(message);
