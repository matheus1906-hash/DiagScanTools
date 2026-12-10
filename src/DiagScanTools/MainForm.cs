using System.Reflection;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace DiagScanTools;

internal sealed class MainForm : Form
{
    public const string WindowTitle = "Diag Scan Tools";
    public const string AppHost = "app.diagscan";    // interface (servida de dentro do .exe)
    public const string DocsHost = "docs.diagscan";  // documentos do cache local (somente leitura)
    public static readonly string AppOrigin = $"https://{AppHost}";

    /// <summary>Política de conteúdo: nada de scripts externos, eval, plugins ou formulários.</summary>
    private const string Csp =
        "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; " +
        "connect-src 'self'; frame-src https://docs.diagscan; media-src 'none'; object-src 'none'; " +
        "base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

    private readonly WebView2 _web = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(14, 17, 22) };
    private readonly Bridge _bridge;
    private readonly Assembly _asm = typeof(MainForm).Assembly;
    private readonly Task<CoreWebView2Environment> _env;

    /// <summary>Recursos embutidos indexados por caminho web ("css/app.css"), independente da barra usada pelo MSBuild.</summary>
    private static readonly Dictionary<string, string> UiResources = typeof(MainForm).Assembly.GetManifestResourceNames()
        .Where(n => n.StartsWith("ui/", StringComparison.Ordinal))
        .ToDictionary(n => n[3..].Replace('\\', '/'), n => n, StringComparer.Ordinal);

    public MainForm()
    {
        Text = WindowTitle;
        MinimumSize = new Size(980, 640);
        Size = new Size(1360, 860);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(14, 17, 22);
        Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!) ?? Icon;
        KeyPreview = true;
        Controls.Add(_web);
        _bridge = new Bridge(this, _web);
        // O processo do navegador começa a subir já agora, em paralelo com a criação da janela.
        _env = CoreWebView2Environment.CreateAsync(null, AppPaths.WebData, new CoreWebView2EnvironmentOptions
        {
            // Sem extensões, sem sincronização, sem Smartscreen remoto de conteúdo local.
            AdditionalBrowserArguments = "--disable-features=msSmartScreenProtection,AutofillServerCommunication --disable-background-networking",
            AreBrowserExtensionsEnabled = false,
            EnableTrackingPrevention = true,
        });
        WindowStore.Restore(this);
        HandleCreated += (_, _) => Native.UseDarkTitleBar(Handle, true);
        Load += async (_, _) => await InitAsync();
        FormClosing += (_, _) => WindowStore.Save(this);
    }

    public void SetTitleBarDark(bool dark) => Native.UseDarkTitleBar(Handle, dark);

    private async Task InitAsync()
    {
        await _web.EnsureCoreWebView2Async(await _env);
        var core = _web.CoreWebView2;

        var s = core.Settings;
#if DEBUG
        s.AreDevToolsEnabled = true;
#else
        s.AreDevToolsEnabled = false;
#endif
        s.AreDefaultContextMenusEnabled = false;
        s.AreDefaultScriptDialogsEnabled = false;
        s.AreHostObjectsAllowed = false;
        s.IsStatusBarEnabled = false;
        s.IsZoomControlEnabled = false;
        s.IsPasswordAutosaveEnabled = false;
        s.IsGeneralAutofillEnabled = false;
        s.IsSwipeNavigationEnabled = false;
        s.IsPinchZoomEnabled = true;
        s.IsBuiltInErrorPageEnabled = false;
        s.IsWebMessageEnabled = true;
        s.IsNonClientRegionSupportEnabled = false;
        s.AreBrowserAcceleratorKeysEnabled = false; // sem F5/Ctrl+R/Ctrl+P/Ctrl+Shift+I etc.
        s.UserAgent += $" DiagScanTools/{Application.ProductVersion.Split('+')[0]}";

        // Documentos baixados: pasta mapeada como somente leitura, sem fetch/XHR de outras origens.
        core.SetVirtualHostNameToFolderMapping(DocsHost, AppPaths.Docs, CoreWebView2HostResourceAccessKind.DenyCors);

        // Interface: servida da memória (recursos embutidos no .exe) com cabeçalhos de segurança.
        core.AddWebResourceRequestedFilter($"{AppOrigin}/*", CoreWebView2WebResourceContext.All);
        core.WebResourceRequested += OnResource;

        core.NavigationStarting += (_, e) =>
        {
            if (!e.Uri.StartsWith(AppOrigin + "/", StringComparison.Ordinal)) { e.Cancel = true; TryOpenExternal(e.Uri); }
        };
        core.FrameNavigationStarting += (_, e) =>
        {
            if (!e.Uri.StartsWith($"https://{DocsHost}/", StringComparison.Ordinal) && !e.Uri.StartsWith(AppOrigin + "/", StringComparison.Ordinal))
                e.Cancel = true;
        };
        core.NewWindowRequested += (_, e) => { e.Handled = true; TryOpenExternal(e.Uri); };
        core.DownloadStarting += (_, e) => { e.Cancel = true; }; // downloads só pelo app (com validação)
        core.PermissionRequested += (_, e) => { e.State = CoreWebView2PermissionState.Deny; };
        core.ProcessFailed += (_, e) =>
        {
            if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited) Application.Restart();
            else core.Reload();
        };
        core.WebMessageReceived += _bridge.OnMessage;

        core.Navigate($"{AppOrigin}/index.html");
    }

    private static void TryOpenExternal(string uri)
    {
        if (string.IsNullOrEmpty(uri) || uri.StartsWith(AppOrigin, StringComparison.Ordinal)) return;
        SafeShell.OpenUrl(uri); // só abre se for https em domínio da lista branca
    }

    private static readonly Dictionary<string, string> Mime = new(StringComparer.OrdinalIgnoreCase)
    {
        [".html"] = "text/html; charset=utf-8", [".css"] = "text/css; charset=utf-8",
        [".js"] = "text/javascript; charset=utf-8", [".json"] = "application/json; charset=utf-8",
        [".svg"] = "image/svg+xml", [".png"] = "image/png", [".ico"] = "image/x-icon",
        [".woff2"] = "font/woff2",
    };

    private void OnResource(object? sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        var env = _web.CoreWebView2.Environment;
        var uri = new Uri(e.Request.Uri);
        var path = Uri.UnescapeDataString(uri.AbsolutePath).TrimStart('/');
        if (path.Length == 0) path = "index.html";

        if (path.Contains("..") || path.Contains('\\') || e.Request.Method != "GET")
        {
            e.Response = env.CreateWebResourceResponse(null, 403, "Forbidden", "");
            return;
        }

        // O catálogo atualizado pelo usuário substitui o embutido.
        Stream? stream = path == "data/catalog.json" && DriveCatalog.LoadUserCatalog() is { } userCat
            ? new MemoryStream(System.Text.Encoding.UTF8.GetBytes(userCat))
            : UiResources.TryGetValue(path, out var resName) ? _asm.GetManifestResourceStream(resName) : null;
        if (stream is null)
        {
            e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "");
            return;
        }
        var mime = Mime.GetValueOrDefault(Path.GetExtension(path), "application/octet-stream");
        var headers =
            $"Content-Type: {mime}\r\n" +
            $"Content-Security-Policy: {Csp}\r\n" +
            "X-Content-Type-Options: nosniff\r\n" +
            "Referrer-Policy: no-referrer\r\n" +
            "Cross-Origin-Opener-Policy: same-origin\r\n" +
            "Permissions-Policy: camera=(), microphone=(), geolocation=(), usb=(), serial=(), hid=(), payment=()\r\n" +
            "Cache-Control: no-cache";
        e.Response = env.CreateWebResourceResponse(stream, 200, "OK", headers);
    }

    protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
    {
        if (keyData == Keys.F11) { ToggleFullscreen(); return true; }
        return base.ProcessCmdKey(ref msg, keyData);
    }

    private FormWindowState _prevState;
    private FormBorderStyle _prevBorder;
    public bool IsFullscreen { get; private set; }

    public void ToggleFullscreen()
    {
        if (!IsFullscreen)
        {
            _prevState = WindowState; _prevBorder = FormBorderStyle;
            FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Normal; WindowState = FormWindowState.Maximized;
        }
        else
        {
            FormBorderStyle = _prevBorder; WindowState = _prevState;
        }
        IsFullscreen = !IsFullscreen;
    }
}

/// <summary>Guarda posição/tamanho da janela entre execuções.</summary>
internal static class WindowStore
{
    private sealed record State(int X, int Y, int W, int H, bool Max);

    public static void Restore(Form f)
    {
        try
        {
            if (!File.Exists(AppPaths.WindowState)) return;
            var s = JsonSerializer.Deserialize<State>(File.ReadAllText(AppPaths.WindowState));
            if (s is null || s.W < 600 || s.H < 400) return;
            var rect = new Rectangle(s.X, s.Y, s.W, s.H);
            if (!Screen.AllScreens.Any(sc => sc.WorkingArea.IntersectsWith(rect))) return;
            f.StartPosition = FormStartPosition.Manual;
            f.Bounds = rect;
            if (s.Max) f.WindowState = FormWindowState.Maximized;
        }
        catch { }
    }

    public static void Save(Form f)
    {
        try
        {
            var b = f.WindowState == FormWindowState.Normal ? f.Bounds : f.RestoreBounds;
            File.WriteAllText(AppPaths.WindowState, JsonSerializer.Serialize(new State(b.X, b.Y, b.Width, b.Height, f.WindowState == FormWindowState.Maximized)));
        }
        catch { }
    }
}
