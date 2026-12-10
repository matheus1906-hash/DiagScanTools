using System.IO.Compression;
using System.Text;
using System.Text.Json.Nodes;
using System.Xml;
using System.Xml.Linq;

namespace DiagScanTools;

/// <summary>
/// Lê documentos Office (DOCX, PPTX, XLSX, ODT) e devolve só texto, tabelas e imagens (PNG/JPEG/GIF em data:)
/// para o visualizador do app desenhar — sem programa externo, sem macros, sem nada executável.
/// Proteções: tamanho máximo por parte do ZIP, XML sem DTD, limite de blocos e de bytes de imagem.
/// </summary>
internal static class OfficeReader
{
    private const long MaxPart = 40L * 1024 * 1024;
    private const long MaxImages = 25L * 1024 * 1024;
    private const int MaxBlocks = 6000;

    private static readonly XNamespace W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    private static readonly XNamespace A = "http://schemas.openxmlformats.org/drawingml/2006/main";
    private static readonly XNamespace R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private static readonly XNamespace P = "http://schemas.openxmlformats.org/presentationml/2006/main";
    private static readonly XNamespace S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static readonly XNamespace Rel = "http://schemas.openxmlformats.org/package/2006/relationships";
    private static readonly XNamespace OText = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";
    private static readonly XNamespace OTable = "urn:oasis:names:tc:opendocument:xmlns:table:1.0";

    public static JsonArray Read(string path, string ext)
    {
        using var zip = ZipFile.OpenRead(path);
        var ctx = new Ctx(zip);
        switch (ext)
        {
            case ".docx": Docx(ctx); break;
            case ".pptx": Pptx(ctx); break;
            case ".xlsx": Xlsx(ctx); break;
            case ".odt": Odt(ctx); break;
            default: throw new UserFacingException("Formato não suportado.");
        }
        return ctx.Out;
    }

    private sealed class Ctx(ZipArchive zip)
    {
        public readonly ZipArchive Zip = zip;
        public readonly JsonArray Out = [];
        public long ImageBytes;

        public void Add(JsonObject block)
        {
            if (Out.Count >= MaxBlocks) return;
            Out.Add(block);
        }

        public void Text(string kind, string text)
        {
            text = text.Trim();
            if (text.Length > 0) Add(new JsonObject { ["t"] = kind, ["text"] = text });
        }

        public XDocument? Xml(string name)
        {
            var e = Zip.GetEntry(name);
            if (e is null) return null;
            if (e.Length > MaxPart) throw new UserFacingException("Documento grande demais para o visualizador.");
            using var s = e.Open();
            using var r = XmlReader.Create(s, new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit, XmlResolver = null, MaxCharactersInDocument = MaxPart });
            return XDocument.Load(r);
        }

        /// <summary>Relacionamentos (rId → caminho dentro do ZIP) de uma parte.</summary>
        public Dictionary<string, string> Rels(string part)
        {
            var dir = Path.GetDirectoryName(part)!.Replace('\\', '/');
            var relsName = $"{dir}/_rels/{Path.GetFileName(part)}.rels";
            var map = new Dictionary<string, string>();
            var x = Xml(relsName);
            if (x is null) return map;
            foreach (var r in x.Descendants(Rel + "Relationship"))
            {
                var id = (string?)r.Attribute("Id"); var target = (string?)r.Attribute("Target");
                if (id is null || target is null || (string?)r.Attribute("TargetMode") == "External") continue;
                map[id] = Normalize(target.StartsWith('/') ? target[1..] : $"{dir}/{target}");
            }
            return map;
        }

        public void Image(string? zipPath)
        {
            if (zipPath is null) return;
            var e = Zip.GetEntry(zipPath);
            var mime = Path.GetExtension(zipPath).ToLowerInvariant() switch { ".png" => "image/png", ".jpg" or ".jpeg" => "image/jpeg", ".gif" => "image/gif", _ => null };
            if (e is null || mime is null || e.Length > 8 * 1024 * 1024 || ImageBytes + e.Length > MaxImages) return;
            using var s = e.Open();
            using var ms = new MemoryStream();
            s.CopyTo(ms);
            var bytes = ms.ToArray();
            var ok = mime switch
            {
                "image/png" => bytes.AsSpan().StartsWith(new byte[] { 0x89, 0x50, 0x4E, 0x47 }),
                "image/jpeg" => bytes.AsSpan().StartsWith(new byte[] { 0xFF, 0xD8, 0xFF }),
                _ => bytes.AsSpan().StartsWith("GIF8"u8),
            };
            if (!ok) return;
            ImageBytes += bytes.Length;
            Add(new JsonObject { ["t"] = "img", ["src"] = $"data:{mime};base64,{Convert.ToBase64String(bytes)}" });
        }
    }

    private static string Normalize(string p)
    {
        var parts = new List<string>();
        foreach (var seg in p.Replace('\\', '/').Split('/'))
        {
            if (seg is "" or ".") continue;
            if (seg == "..") { if (parts.Count > 0) parts.RemoveAt(parts.Count - 1); continue; }
            parts.Add(seg);
        }
        return string.Join('/', parts);
    }

    // ---------------- Word ----------------
    private static void Docx(Ctx c)
    {
        const string part = "word/document.xml";
        var doc = c.Xml(part) ?? throw new UserFacingException("Documento Word inválido.");
        var rels = c.Rels(part);
        var body = doc.Root?.Element(W + "body");
        if (body is null) return;
        foreach (var el in body.Elements())
        {
            if (el.Name == W + "p") WordParagraph(c, el, rels);
            else if (el.Name == W + "tbl")
            {
                var rows = new JsonArray();
                foreach (var tr in el.Elements(W + "tr"))
                {
                    var row = new JsonArray();
                    foreach (var tc in tr.Elements(W + "tc")) row.Add(string.Join("\n", tc.Elements(W + "p").Select(WordText)).Trim());
                    rows.Add(row);
                }
                c.Add(new JsonObject { ["t"] = "table", ["rows"] = rows });
            }
        }
    }

    private static void WordParagraph(Ctx c, XElement p, Dictionary<string, string> rels)
    {
        var style = (string?)p.Element(W + "pPr")?.Element(W + "pStyle")?.Attribute(W + "val") ?? "";
        var heading = style.Contains("eading", StringComparison.OrdinalIgnoreCase) || style.Contains("tulo", StringComparison.OrdinalIgnoreCase) || style.Equals("Title", StringComparison.OrdinalIgnoreCase);
        var list = p.Element(W + "pPr")?.Element(W + "numPr") is not null;
        var text = WordText(p);
        c.Text(heading ? "h" : list ? "li" : "p", text);
        foreach (var blip in p.Descendants(A + "blip"))
            if ((string?)blip.Attribute(R + "embed") is { } rid && rels.TryGetValue(rid, out var target)) c.Image(target);
    }

    private static string WordText(XElement p)
    {
        var sb = new StringBuilder();
        foreach (var n in p.Descendants())
        {
            if (n.Name == W + "t") sb.Append(n.Value);
            else if (n.Name == W + "tab") sb.Append('\t');
            else if (n.Name == W + "br" || n.Name == W + "cr") sb.Append('\n');
        }
        return sb.ToString();
    }

    // ---------------- PowerPoint ----------------
    private static void Pptx(Ctx c)
    {
        const string part = "ppt/presentation.xml";
        var pres = c.Xml(part) ?? throw new UserFacingException("Apresentação inválida.");
        var rels = c.Rels(part);
        var n = 0;
        foreach (var sid in pres.Descendants(P + "sldId"))
        {
            if ((string?)sid.Attribute(R + "id") is not { } rid || !rels.TryGetValue(rid, out var slidePath)) continue;
            var slide = c.Xml(slidePath);
            if (slide is null) continue;
            c.Add(new JsonObject { ["t"] = "slide", ["n"] = ++n });
            var srels = c.Rels(slidePath);
            foreach (var el in slide.Descendants())
            {
                if (el.Name == A + "p")
                {
                    var text = string.Concat(el.Descendants(A + "t").Select((t) => t.Value));
                    c.Text("p", text);
                }
                else if (el.Name == A + "blip" && (string?)el.Attribute(R + "embed") is { } r && srels.TryGetValue(r, out var img)) c.Image(img);
                else if (el.Name == A + "tbl")
                {
                    var rows = new JsonArray();
                    foreach (var tr in el.Elements(A + "tr"))
                    {
                        var row = new JsonArray();
                        foreach (var tc in tr.Elements(A + "tc")) row.Add(string.Join("\n", tc.Descendants(A + "p").Select((pp) => string.Concat(pp.Descendants(A + "t").Select((t) => t.Value)))).Trim());
                        rows.Add(row);
                    }
                    c.Add(new JsonObject { ["t"] = "table", ["rows"] = rows });
                }
            }
        }
    }

    // ---------------- Excel ----------------
    private static void Xlsx(Ctx c)
    {
        const string part = "xl/workbook.xml";
        var wb = c.Xml(part) ?? throw new UserFacingException("Planilha inválida.");
        var rels = c.Rels(part);
        var shared = c.Xml("xl/sharedStrings.xml")?.Root?.Elements(S + "si").Select((si) => string.Concat(si.Descendants(S + "t").Select((t) => t.Value))).ToList() ?? [];
        foreach (var sh in wb.Descendants(S + "sheet"))
        {
            if ((string?)sh.Attribute(R + "id") is not { } rid || !rels.TryGetValue(rid, out var sheetPath)) continue;
            var sheet = c.Xml(sheetPath);
            if (sheet is null) continue;
            c.Text("h", (string?)sh.Attribute("name") ?? "Planilha");
            var rows = new JsonArray();
            foreach (var row in sheet.Descendants(S + "row").Take(3000))
            {
                var cells = new SortedDictionary<int, string>();
                foreach (var cell in row.Elements(S + "c"))
                {
                    var col = ColumnIndex((string?)cell.Attribute("r"));
                    var t = (string?)cell.Attribute("t");
                    var v = cell.Element(S + "v")?.Value;
                    var text = t switch
                    {
                        "s" when int.TryParse(v, out var i) && i >= 0 && i < shared.Count => shared[i],
                        "inlineStr" => string.Concat(cell.Descendants(S + "t").Select((x) => x.Value)),
                        _ => v ?? "",
                    };
                    if (col >= 0 && col < 200) cells[col] = text;
                }
                if (cells.Count == 0) continue;
                var arr = new JsonArray();
                for (int i = 0; i <= cells.Keys.Max(); i++) arr.Add(cells.GetValueOrDefault(i, ""));
                rows.Add(arr);
            }
            if (rows.Count > 0) c.Add(new JsonObject { ["t"] = "table", ["rows"] = rows });
        }
    }

    private static int ColumnIndex(string? r)
    {
        if (r is null) return -1;
        int n = 0;
        foreach (var ch in r) { if (ch is < 'A' or > 'Z') break; n = n * 26 + (ch - 'A' + 1); }
        return n - 1;
    }

    // ---------------- OpenDocument ----------------
    private static void Odt(Ctx c)
    {
        var doc = c.Xml("content.xml") ?? throw new UserFacingException("Documento ODT inválido.");
        foreach (var el in doc.Descendants())
        {
            if (el.Name == OText + "h") c.Text("h", el.Value);
            else if (el.Name == OText + "p" && el.Ancestors(OTable + "table").FirstOrDefault() is null) c.Text("p", el.Value);
            else if (el.Name == OTable + "table")
            {
                var rows = new JsonArray();
                foreach (var tr in el.Descendants(OTable + "table-row"))
                    rows.Add(new JsonArray(tr.Elements(OTable + "table-cell").Select((tc) => (JsonNode?)JsonValue.Create(tc.Value)).ToArray()));
                c.Add(new JsonObject { ["t"] = "table", ["rows"] = rows });
            }
        }
    }
}
