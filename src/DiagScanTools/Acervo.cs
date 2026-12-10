using System.Reflection;
using System.Text.Json;

namespace DiagScanTools;

/// <summary>
/// Índice do acervo próprio (release "acervo" do repositório), embutido no .exe no momento do build.
/// Cada documento é um trecho (offset + tamanho) de um pacote .bin, com SHA-256 conferido depois do download.
/// Como o índice está dentro do .exe, um pacote adulterado no servidor é recusado.
/// </summary>
internal static class Acervo
{
    public const string BaseUrl = "https://github.com/matheus1906-hash/DiagScanTools/releases/download/acervo/";

    public sealed record Entry(string Pack, long Offset, long Length, string Sha256);

    private static readonly Lazy<Dictionary<string, Entry>> Index = new(Load);

    public static int Count => Index.Value.Count;

    public static bool TryGet(string id, out Entry entry) => Index.Value.TryGetValue(id, out entry!);

    private static Dictionary<string, Entry> Load()
    {
        var map = new Dictionary<string, Entry>(StringComparer.Ordinal);
        try
        {
            using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("acervo.json");
            if (s is null) return map;
            using var doc = JsonDocument.Parse(s);
            foreach (var f in doc.RootElement.GetProperty("files").EnumerateObject())
            {
                var v = f.Value;
                var pack = v.GetProperty("p").GetString() ?? "";
                var sha = v.GetProperty("h").GetString() ?? "";
                // Só nomes de pacote no formato esperado e hashes válidos: nada vira URL arbitrária.
                if (!AppPaths.IsValidId(f.Name) || !IsPackName(pack) || sha.Length != 64) continue;
                map[f.Name] = new Entry(pack, v.GetProperty("o").GetInt64(), v.GetProperty("n").GetInt64(), sha.ToLowerInvariant());
            }
        }
        catch (Exception) { map.Clear(); }
        return map;
    }

    private static bool IsPackName(string p) =>
        p.Length == 14 && p.StartsWith("acervo-", StringComparison.Ordinal) && p.EndsWith(".bin", StringComparison.Ordinal)
        && p.AsSpan(7, 3).IndexOfAnyExceptInRange('0', '9') < 0;
}
