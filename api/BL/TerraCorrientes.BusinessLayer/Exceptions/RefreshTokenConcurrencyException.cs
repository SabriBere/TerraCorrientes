namespace TerraCorrientes.BusinessLayer.Exceptions;

public class RefreshTokenConcurrencyException : Exception
{
    public RefreshTokenConcurrencyException()
        : base("La sesión ya se está renovando. Intentá nuevamente.") { }
}
