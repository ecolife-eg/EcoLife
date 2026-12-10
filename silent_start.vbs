Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\Compuland\Desktop\EcoLife"
WshShell.Run "node server.js", 0, False
