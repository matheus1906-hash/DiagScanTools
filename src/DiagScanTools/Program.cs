using Microsoft.Web.WebView2.Core;

namespace DiagScanTools;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        // Endurecimento do processo: DLLs só do diretório do sistema (evita DLL hijacking).
        Native.HardenProcess();

        // Depois de uma atualização pelo app: espera a versão antiga fechar e apaga o arquivo antigo.
        Updater.AfterUpdate(args);

        // Uma única instância: se já estiver aberto, traz a janela existente para frente.
        using var mutex = new Mutex(true, @"Local\DiagScanTools.SingleInstance.v1", out bool isNew);
        if (!isNew)
        {
            Native.FocusExistingWindow(MainForm.WindowTitle);
            return;
        }

        ApplicationConfiguration.Initialize();

        string? runtime = null;
        try { runtime = CoreWebView2Environment.GetAvailableBrowserVersionString(); }
        catch (WebView2RuntimeNotFoundException) { }

        if (string.IsNullOrEmpty(runtime))
        {
            var r = MessageBox.Show(
                "O Diag Scan Tools precisa do Microsoft Edge WebView2 Runtime (já vem no Windows 10/11 atualizados).\n\n" +
                "Deseja abrir a página oficial da Microsoft para instalá-lo?",
                "Diag Scan Tools", MessageBoxButtons.YesNo, MessageBoxIcon.Information);
            if (r == DialogResult.Yes)
                SafeShell.OpenUrl("https://developer.microsoft.com/microsoft-edge/webview2/");
            return;
        }

        AppPaths.EnsureCreated();
        Application.Run(new MainForm());
    }
}
