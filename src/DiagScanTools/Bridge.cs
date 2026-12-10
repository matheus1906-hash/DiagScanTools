using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace DiagScanTools;

/// <summary>
/// Ponte interface ⇄ sistema. A página só consegue pedir as ações desta lista fechada,
/// e todo argumento é validado aqui (IDs por regex, extensões por lista branca).
/// </summary>
internal sealed class Bridge(MainForm form, WebView2 web)
{
    private readonly DocumentStore _docs = new();
    private CancellationTokenSource? _crawlCts;

    public async void OnMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        // Só aceita mensagens da própria interface (nunca de um documento aberto no visualizador).
        if (!e.Source.StartsWith(MainForm.AppOrigin + "/", StringComparison.Ordinal)) return;

        int reqId = 0;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson, new JsonDocumentOptions { MaxDepth = 8 });
            var root = doc.RootElement;
            reqId = root.GetProperty("id").GetInt32();
            var cmd = root.GetProperty("cmd").GetString() ?? "";
            var args = root.TryGetProperty("args", out var a) ? a : default;
            var data = await HandleAsync(cmd, args);
            Reply(reqId, true, data, null);
        }
        catch (UserFacingException ex) { Reply(reqId, false, null, ex.Message); }
        catch (OperationCanceledException) { Reply(reqId, false, null, "Operação cancelada."); }
        catch (HttpRequestException) { Reply(reqId, false, null, "Sem conexão com a internet ou o Drive não respondeu."); }
        catch (Exception) { Reply(reqId, false, null, "Não foi possível concluir a ação."); }
    }

    private static string Str(JsonElement args, string name, int max = 400)
    {
        if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(name, out var v) || v.ValueKind != JsonValueKind.String)
            throw new UserFacingException("Pedido inválido.");
        var s = v.GetString()!;
        if (s.Length > max) throw new UserFacingException("Pedido inválido.");
        return s;
    }

    private static (string Id, string Ext) Doc(JsonElement args)
    {
        var id = Str(args, "id", 100);
        if (!AppPaths.IsValidId(id)) throw new UserFacingException("Documento inválido.");
        var ext = FileKinds.ExtFromName(Str(args, "name"))
                  ?? throw new UserFacingException("Este tipo de arquivo não pode ser aberto pelo app. Use \"Abrir no Drive\".");
        return (id, ext);
    }

    private async Task<JsonNode?> HandleAsync(string cmd, JsonElement args)
    {
        switch (cmd)
        {
            case "app.info":
            {
                var (c, b) = DocumentStore.Stats();
                return new JsonObject
                {
                    ["version"] = typeof(Bridge).Assembly.GetName().Version?.ToString(3),
                    ["runtime"] = CoreWebView2Environment.GetAvailableBrowserVersionString(),
                    ["cacheCount"] = c, ["cacheBytes"] = b,
                    ["userCatalog"] = File.Exists(AppPaths.UserCatalog),
                };
            }

            case "doc.cached":
            {
                var arr = new JsonArray();
                foreach (var id in DocumentStore.CachedIds()) arr.Add(id);
                return arr;
            }

            case "doc.get":
            {
                var (id, ext) = Doc(args);
                var path = await _docs.GetAsync(id, ext,
                    (done, total) => Post(new JsonObject { ["evt"] = "dl", ["id"] = id, ["done"] = done, ["total"] = total }),
                    CancellationToken.None);
                var kind = FileKinds.KindOf(ext);
                return new JsonObject
                {
                    ["kind"] = kind,
                    ["url"] = kind is "pdf" or "image" ? $"https://{MainForm.DocsHost}/{Path.GetFileName(path)}" : null,
                    ["bytes"] = new FileInfo(path).Length,
                };
            }

            case "doc.openExternal":
            {
                var (id, ext) = Doc(args);
                if (FileKinds.KindOf(ext) is not ("office" or "image")) throw new UserFacingException("Abra este documento pelo visualizador do app.");
                var path = await _docs.GetAsync(id, ext, null, CancellationToken.None);
                if (!SafeShell.OpenCachedDocument(path)) throw new UserFacingException("Não foi possível abrir o arquivo.");
                return null;
            }

            case "doc.saveAs":
            {
                var (id, ext) = Doc(args);
                var path = await _docs.GetAsync(id, ext, null, CancellationToken.None);
                var suggested = SanitizeFileName(Path.GetFileNameWithoutExtension(Str(args, "name"))) + ext;
                var saved = await OnUi(() =>
                {
                    using var dlg = new SaveFileDialog
                    {
                        FileName = suggested, Filter = $"Documento (*{ext})|*{ext}", DefaultExt = ext,
                        AddExtension = true, OverwritePrompt = true, CheckPathExists = true,
                        InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                    };
                    return dlg.ShowDialog(form) == DialogResult.OK ? dlg.FileName : null;
                });
                if (saved is null) return false;
                if (!string.Equals(Path.GetExtension(saved), ext, StringComparison.OrdinalIgnoreCase)) saved += ext;
                await Task.Run(() => File.Copy(path, saved, overwrite: true));
                return true;
            }

            case "doc.openDrive":
            {
                var id = Str(args, "id", 100);
                if (!AppPaths.IsValidId(id)) throw new UserFacingException("Documento inválido.");
                var folder = args.TryGetProperty("folder", out var f) && f.ValueKind == JsonValueKind.True;
                SafeShell.OpenUrl(folder ? $"https://drive.google.com/drive/folders/{id}" : $"https://drive.google.com/file/d/{id}/view");
                return null;
            }

            case "cache.clear":
                DocumentStore.Clear();
                return null;

            case "catalog.refresh":
            {
                _crawlCts?.Cancel();
                _crawlCts = new CancellationTokenSource(TimeSpan.FromMinutes(5));
                var obj = await DriveCatalog.CrawlAsync(DriveCatalog.DefaultRoot,
                    (folders, files) => Post(new JsonObject { ["evt"] = "crawl", ["folders"] = folders, ["files"] = files }),
                    _crawlCts.Token);
                return new JsonObject { ["files"] = ((JsonArray)obj["items"]!).Count, ["folders"] = ((JsonArray)obj["paths"]!).Count };
            }

            case "win.fullscreen":
                await OnUi(() => { form.ToggleFullscreen(); return true; });
                return form.IsFullscreen;

            case "win.theme":
            {
                var dark = Str(args, "mode", 10) == "dark";
                await OnUi(() => { form.SetTitleBarDark(dark); return true; });
                return null;
            }

            case "link.open":
            {
                var url = Str(args, "url", 300);
                if (!SafeShell.OpenUrl(url)) throw new UserFacingException("Link bloqueado por segurança.");
                return null;
            }

            default:
                throw new UserFacingException("Ação desconhecida.");
        }
    }

    private static string SanitizeFileName(string s)
    {
        var bad = Path.GetInvalidFileNameChars();
        var clean = new string(s.Select(c => bad.Contains(c) ? '_' : c).ToArray()).Trim(' ', '.');
        if (clean.Length == 0) clean = "documento";
        return clean.Length > 120 ? clean[..120] : clean;
    }

    private Task<T> OnUi<T>(Func<T> fn)
    {
        var tcs = new TaskCompletionSource<T>();
        form.BeginInvoke(() => { try { tcs.SetResult(fn()); } catch (Exception ex) { tcs.SetException(ex); } });
        return tcs.Task;
    }

    private void Reply(int id, bool ok, JsonNode? data, string? error) =>
        Post(new JsonObject { ["id"] = id, ["ok"] = ok, ["data"] = data, ["error"] = error });

    private void Post(JsonObject msg)
    {
        var json = msg.ToJsonString();
        if (form.IsDisposed) return;
        form.BeginInvoke(() => { try { web.CoreWebView2?.PostWebMessageAsJson(json); } catch { } });
    }
}
