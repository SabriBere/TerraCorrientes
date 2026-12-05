using System.Reflection;

namespace TerraCorrientes.PresentationLayer;

public static class ApiVersion
{
    public static string Current { get; } = GetCurrent();

    private static string GetCurrent()
    {
        var informationalVersion =
            typeof(ApiVersion)
                .Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()
                ?.InformationalVersion
            ?? "0.0.0";

        return informationalVersion.Split('+', 2)[0];
    }
}
