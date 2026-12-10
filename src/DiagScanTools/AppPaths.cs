using System.Text.RegularExpressions;

namespace DiagScanTools;

/// <summary>Pastas do app (sempre no perfil do usuário, nunca exige administrador).</summary>
internal static partial class AppPaths
{
    public static readonly string Root = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DiagScanTools");

    public static readonly string Docs = Path.Combine(Root, "docs");
    public static readonly string WebData = Path.Combine(Root, "webview");
    public static readonly string UserCatalog = Path.Combine(Root, "catalog.json");
    public static readonly string WindowState = Path.Combine(Root, "window.json");

    public static void EnsureCreated()
    {
        Directory.CreateDirectory(Root);
        Directory.CreateDirectory(Docs);
        Directory.CreateDirectory(WebData);
    }

    /// <summary>IDs do Google Drive: só letras, números, '-' e '_'. Tudo o mais é recusado.</summary>
    [GeneratedRegex("^[A-Za-z0-9_-]{10,100}$", RegexOptions.CultureInvariant)]
    public static partial Regex DriveIdRegex();

    public static bool IsValidId(string? id) => id is not null && DriveIdRegex().IsMatch(id);

    /// <summary>Caminho no cache para um id+extensão já validados (sem path traversal possível).</summary>
    public static string DocPath(string id, string ext)
    {
        if (!IsValidId(id)) throw new ArgumentException("id inválido");
        if (!FileKinds.IsAllowed(ext)) throw new ArgumentException("extensão não permitida");
        var full = Path.GetFullPath(Path.Combine(Docs, id + ext));
        if (!full.StartsWith(Path.GetFullPath(Docs) + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException();
        return full;
    }
}

/// <summary>Lista branca de tipos de arquivo e suas assinaturas ("magic bytes").</summary>
internal static class FileKinds
{
    private static readonly Dictionary<string, (string Kind, byte[][] Magic)> Map = new(StringComparer.OrdinalIgnoreCase)
    {
        [".pdf"]  = ("pdf",    [ "%PDF"u8.ToArray() ]),
        [".jpg"]  = ("image",  [ [0xFF, 0xD8, 0xFF] ]),
        [".jpeg"] = ("image",  [ [0xFF, 0xD8, 0xFF] ]),
        [".png"]  = ("image",  [ [0x89, 0x50, 0x4E, 0x47] ]),
        [".docx"] = ("office", [ [0x50, 0x4B, 0x03, 0x04] ]),
        [".pptx"] = ("office", [ [0x50, 0x4B, 0x03, 0x04] ]),
        [".xlsx"] = ("office", [ [0x50, 0x4B, 0x03, 0x04] ]),
        [".odt"]  = ("office", [ [0x50, 0x4B, 0x03, 0x04] ]),
        [".doc"]  = ("office", [ [0xD0, 0xCF, 0x11, 0xE0] ]),
        [".ppt"]  = ("office", [ [0xD0, 0xCF, 0x11, 0xE0] ]),
        [".xls"]  = ("office", [ [0xD0, 0xCF, 0x11, 0xE0] ]),
    };

    public static bool IsAllowed(string ext) => Map.ContainsKey(ext);

    public static string KindOf(string ext) => Map.TryGetValue(ext, out var v) ? v.Kind : "blocked";

    /// <summary>Extrai a extensão de um nome vindo da interface, só se estiver na lista branca.</summary>
    public static string? ExtFromName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name)) return null;
        var ext = Path.GetExtension(name.Trim().TrimEnd('\'', '"', ' ')).ToLowerInvariant();
        return IsAllowed(ext) ? ext : null;
    }

    public static bool MatchesMagic(string ext, ReadOnlySpan<byte> head)
    {
        if (!Map.TryGetValue(ext, out var v)) return false;
        foreach (var m in v.Magic)
        {
            // PDFs às vezes têm alguns bytes de lixo antes do cabeçalho: tolera até 1 KB.
            if (ext == ".pdf")
            {
                if (head.IndexOf(m) is >= 0 and < 1024) return true;
            }
            else if (head.Length >= m.Length && head[..m.Length].SequenceEqual(m)) return true;
        }
        return false;
    }
}
