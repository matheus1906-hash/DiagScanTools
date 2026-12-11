using System.Net;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace DiagScanTools;

/// <summary>
/// Atualiza o catálogo lendo a pasta pública do Drive (só nomes e IDs, nada é baixado).
/// Gera o mesmo formato de tools/crawl_drive.py.
/// </summary>
internal static partial class DriveCatalog
{
    public const string DefaultRoot = "1IIkx6gF4v2Bqv2MyrQX8MSJauNCO8Acf";
    private const int MaxFolders = 5000;
    private const int MaxItems = 100_000;

    private static readonly HashSet<string> Blocked = new(StringComparer.OrdinalIgnoreCase)
    {
        ".exe", ".msi", ".bat", ".cmd", ".com", ".scr", ".ps1", ".vbs", ".js", ".jar", ".dll", ".lnk", ".reg", ".hta",
    };

    [GeneratedRegex("<div class=\"flip-entry\" id=\"entry-([^\"]+)\".*?<a href=\"([^\"]+)\".*?flip-entry-title\">([^<]*)</div>.*?flip-entry-last-modified\"><div>([^<]*)", RegexOptions.Singleline | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 5000)]
    private static partial Regex EntryRegex();

    private static readonly HttpClient Http = CreateClient();

    private static HttpClient CreateClient()
    {
        var c = new HttpClient(new SocketsHttpHandler { AllowAutoRedirect = true, MaxAutomaticRedirections = 3, AutomaticDecompression = DecompressionMethods.All })
        { Timeout = TimeSpan.FromSeconds(30) };
        c.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) DiagScanTools/0.4");
        return c;
    }

    private sealed record Entry(string Id, string Name, bool Folder, string Mod);

    private static async Task<List<Entry>> ListAsync(string folderId, CancellationToken ct)
    {
        string html = "";
        for (int attempt = 0; attempt < 3; attempt++)
        {
            try
            {
                html = await Http.GetStringAsync($"https://drive.google.com/embeddedfolderview?id={folderId}", ct).ConfigureAwait(false);
                break;
            }
            catch when (attempt < 2 && !ct.IsCancellationRequested) { await Task.Delay(600 * (attempt + 1), ct).ConfigureAwait(false); }
        }
        var list = new List<Entry>();
        foreach (Match m in EntryRegex().Matches(html))
        {
            var id = m.Groups[1].Value;
            if (!AppPaths.IsValidId(id)) continue;
            var name = WebUtility.HtmlDecode(m.Groups[3].Value).Trim();
            if (name.Length is 0 or > 400) continue;
            list.Add(new Entry(id, name, m.Groups[2].Value.Contains("/folders/"), WebUtility.HtmlDecode(m.Groups[4].Value).Trim()));
        }
        return list;
    }

    public static async Task<JsonObject> CrawlAsync(string rootId, Action<int, int>? progress, CancellationToken ct)
    {
        if (!AppPaths.IsValidId(rootId)) throw new UserFacingException("ID de pasta inválido.");

        var paths = new List<(string P, string Id)> { ("", rootId) };
        var items = new List<(string Id, string Name, int Path, string Mod)>();
        var gate = new SemaphoreSlim(8);
        var pending = new List<Task<(int, List<Entry>)>>();

        Task<(int, List<Entry>)> Start(int idx) => Task.Run(async () =>
        {
            await gate.WaitAsync(ct).ConfigureAwait(false);
            try { return (idx, await ListAsync(paths[idx].Id, ct).ConfigureAwait(false)); }
            finally { gate.Release(); }
        }, ct);

        pending.Add(Start(0));
        while (pending.Count > 0)
        {
            var done = await Task.WhenAny(pending).ConfigureAwait(false);
            pending.Remove(done);
            var (pidx, entries) = await done.ConfigureAwait(false);
            var basePath = paths[pidx].P;
            foreach (var e in entries)
            {
                if (e.Folder)
                {
                    if (paths.Count >= MaxFolders) continue;
                    paths.Add((basePath.Length == 0 ? e.Name : basePath + "/" + e.Name, e.Id));
                    pending.Add(Start(paths.Count - 1));
                }
                else
                {
                    if (items.Count >= MaxItems || Blocked.Contains(Path.GetExtension(e.Name))) continue;
                    items.Add((e.Id, e.Name, pidx, e.Mod));
                }
            }
            progress?.Invoke(paths.Count, items.Count);
        }

        if (items.Count == 0) throw new UserFacingException("Não foi possível ler o acervo do Drive (sem internet ou pasta indisponível).");

        items.Sort((a, b) =>
        {
            int c = string.CompareOrdinal(paths[a.Path].P, paths[b.Path].P);
            return c != 0 ? c : string.Compare(a.Name, b.Name, StringComparison.OrdinalIgnoreCase);
        });

        var jPaths = new JsonArray();
        foreach (var p in paths) jPaths.Add(new JsonObject { ["p"] = p.P, ["id"] = p.Id });
        var jItems = new JsonArray();
        foreach (var it in items) jItems.Add(new JsonArray(it.Id, it.Name, it.Path, it.Mod));

        var obj = new JsonObject
        {
            ["v"] = 1, ["root"] = rootId, ["generated"] = DateTime.Now.ToString("yyyy-MM-dd"),
            ["paths"] = jPaths, ["items"] = jItems,
        };
        var tmp = AppPaths.UserCatalog + ".tmp";
        await File.WriteAllTextAsync(tmp, obj.ToJsonString(), ct).ConfigureAwait(false);
        File.Move(tmp, AppPaths.UserCatalog, overwrite: true);
        return obj;
    }

    /// <summary>Catálogo atualizado pelo usuário, se existir e for válido.</summary>
    public static string? LoadUserCatalog()
    {
        try
        {
            if (!File.Exists(AppPaths.UserCatalog)) return null;
            var text = File.ReadAllText(AppPaths.UserCatalog);
            using var doc = JsonDocument.Parse(text);
            if (doc.RootElement.GetProperty("v").GetInt32() != 1) return null;
            return text;
        }
        catch { return null; }
    }
}
