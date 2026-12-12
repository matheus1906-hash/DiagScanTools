using System.Reflection;
using System.Text.Json;

namespace DiagScanTools;

/// <summary>
/// Índice do acervo próprio (release "acervo" do repositório DiagScanTools-acervo).
/// Cada documento é um trecho (offset + tamanho) de um pacote .bin, com SHA-256 conferido depois do download.
/// O índice embutido no .exe vale primeiro; o índice publicado (baixado por HTTPS do GitHub e guardado para uso offline)
/// só completa os documentos copiados depois do build.
/// </summary>
internal static class Acervo
{
    public const string BaseUrl = "https://github.com/matheus1906-hash/DiagScanTools-acervo/releases/download/acervo/";

    /// <summary>Ext: tipo real do arquivo no acervo (pode diferir do nome, por exemplo quando foi convertido para PDF).</summary>
    public sealed record Entry(string Pack, long Offset, long Length, string Sha256, string? Ext);

    public const long MaxManifestBytes = 16L * 1024 * 1024;

    private static readonly Lazy<Dictionary<string, Entry>> Index = new(() =>
    {
        using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("acervo.json");
        return s is null ? new(StringComparer.Ordinal) : Parse(s);
    });

    private static readonly string CachedRemote = Path.Combine(AppPaths.Root, "acervo.json");
    private static volatile Dictionary<string, Entry>? _remote;

    public static int Count => Index.Value.Count;

    public static bool TryGet(string id, out Entry entry)
    {
        // O índice publicado é o mais novo (pode ter documentos convertidos depois do build): vale primeiro.
        _remote ??= LoadCached();
        if (_remote.TryGetValue(id, out entry!)) return true;
        return Index.Value.TryGetValue(id, out entry!);
    }

    /// <summary>Guarda e passa a usar um índice publicado mais novo (bytes já baixados por HTTPS de host fixo).</summary>
    public static bool Update(byte[] json)
    {
        if (json.Length > MaxManifestBytes) return false;
        var map = Parse(new MemoryStream(json));
        if (map.Count == 0) return false;
        _remote = map;
        try
        {
            var tmp = CachedRemote + ".part";
            File.WriteAllBytes(tmp, json);
            File.Move(tmp, CachedRemote, overwrite: true);
        }
        catch (IOException) { }
        return true;
    }

    private static Dictionary<string, Entry> LoadCached()
    {
        try
        {
            if (File.Exists(CachedRemote) && new FileInfo(CachedRemote).Length <= MaxManifestBytes)
            {
                using var s = File.OpenRead(CachedRemote);
                return Parse(s);
            }
        }
        catch (IOException) { }
        return new(StringComparer.Ordinal);
    }

    private static Dictionary<string, Entry> Parse(Stream s)
    {
        var map = new Dictionary<string, Entry>(StringComparer.Ordinal);
        try
        {
            using var doc = JsonDocument.Parse(s);
            foreach (var f in doc.RootElement.GetProperty("files").EnumerateObject())
            {
                var v = f.Value;
                var pack = v.GetProperty("p").GetString() ?? "";
                var sha = v.GetProperty("h").GetString() ?? "";
                // Só nomes de pacote no formato esperado e hashes válidos: nada vira URL arbitrária.
                if (!AppPaths.IsValidId(f.Name) || !IsPackName(pack) || sha.Length != 64) continue;
                long o = v.GetProperty("o").GetInt64(), n = v.GetProperty("n").GetInt64();
                if (o < 0 || n <= 0 || n > DocumentStore.MaxBytes) continue;
                string? ext = v.TryGetProperty("e", out var e) && e.ValueKind == JsonValueKind.String ? e.GetString()!.ToLowerInvariant() : null;
                if (ext is not null && !FileKinds.IsAllowed(ext)) ext = null;
                map[f.Name] = new Entry(pack, o, n, sha.ToLowerInvariant(), ext);
            }
        }
        catch (Exception) { map.Clear(); }
        return map;
    }

    private static bool IsPackName(string p) =>
        p.Length == 14 && p.StartsWith("acervo-", StringComparison.Ordinal) && p.EndsWith(".bin", StringComparison.Ordinal)
        && p.AsSpan(7, 3).IndexOfAnyExceptInRange('0', '9') < 0;
}
