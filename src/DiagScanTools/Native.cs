using System.Diagnostics;
using System.Runtime.InteropServices;

namespace DiagScanTools;

internal static partial class Native
{
    private const uint LOAD_LIBRARY_SEARCH_DEFAULT_DIRS = 0x00001000;

    [LibraryImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool SetDefaultDllDirectories(uint flags);

    [LibraryImport("kernel32.dll", EntryPoint = "SetDllDirectoryW", StringMarshalling = StringMarshalling.Utf16, SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool SetDllDirectory(string lpPathName);

    [LibraryImport("dwmapi.dll")]
    private static partial int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    [LibraryImport("user32.dll", EntryPoint = "FindWindowW", StringMarshalling = StringMarshalling.Utf16)]
    private static partial IntPtr FindWindow(string? cls, string title);

    [LibraryImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool ShowWindow(IntPtr hwnd, int cmd);

    [LibraryImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool SetForegroundWindow(IntPtr hwnd);

    /// <summary>Remove a pasta atual e o PATH da busca de DLLs (mitiga DLL hijacking/planting).</summary>
    public static void HardenProcess()
    {
        try
        {
            SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_DEFAULT_DIRS);
            SetDllDirectory("");
        }
        catch { /* versões muito antigas do Windows: segue sem */ }
    }

    public static void UseDarkTitleBar(IntPtr hwnd, bool dark)
    {
        int v = dark ? 1 : 0;
        _ = DwmSetWindowAttribute(hwnd, 20, ref v, sizeof(int)); // DWMWA_USE_IMMERSIVE_DARK_MODE
        int corner = 2; // DWMWCP_ROUND
        _ = DwmSetWindowAttribute(hwnd, 33, ref corner, sizeof(int));
    }

    public static void FocusExistingWindow(string title)
    {
        var h = FindWindow(null, title);
        if (h == IntPtr.Zero) return;
        ShowWindow(h, 9); // SW_RESTORE
        SetForegroundWindow(h);
    }
}

/// <summary>Abre coisas fora do app com regras rígidas: só https em domínios conhecidos, só arquivos do cache.</summary>
internal static class SafeShell
{
    private static readonly HashSet<string> AllowedHosts = new(StringComparer.OrdinalIgnoreCase)
    {
        // App
        "drive.google.com", "github.com", "developer.microsoft.com",
        // Fontes oficiais citadas na base técnica (js/data/kb.js). Hosts exatos, sem curingas.
        "www.scania.com", "tis.scania.com", "bodybuilder.scania.com",
        "www.volvotrucks.us", "www.macktrucks.com", "rmi.daf.com",
        "service-info.mercedes-benz-trucks.com", "b2bconnect.mercedes-benz.com",
        "www.man.eu", "www.iveco.com",
        "qsol.cummins.com", "quickserve.cummins.com", "www.cummins.com",
        "www.cat.com", "www.deere.com", "agriculture.newholland.com", "www.caseih.com", "www.komatsu.com",
        "www8.garmin.com", "static.nhtsa.gov",
        "www.gov.br", "www.vda.de", "chemicals.basf.com",
        "www.normasbrasil.com.br", "www.legisweb.com.br", "dieselnet.com", "theicct.org",
    };

    public static bool OpenUrl(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var u)) return false;
        if (u.Scheme != Uri.UriSchemeHttps || !AllowedHosts.Contains(u.Host) || !string.IsNullOrEmpty(u.UserInfo)) return false;
        Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true });
        return true;
    }

    /// <summary>Abre um documento de escritório/imagem do cache no programa padrão. PDFs e executáveis nunca.</summary>
    public static bool OpenCachedDocument(string fullPath)
    {
        var ext = Path.GetExtension(fullPath);
        if (FileKinds.KindOf(ext) is not ("office" or "image")) return false;
        var docs = Path.GetFullPath(AppPaths.Docs) + Path.DirectorySeparatorChar;
        if (!Path.GetFullPath(fullPath).StartsWith(docs, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath)) return false;
        Process.Start(new ProcessStartInfo(fullPath) { UseShellExecute = true });
        return true;
    }
}
