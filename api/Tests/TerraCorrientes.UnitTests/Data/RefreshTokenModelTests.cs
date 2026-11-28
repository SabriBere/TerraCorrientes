using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.UnitTests.Data;

public class RefreshTokenModelTests
{
    [Fact]
    public void RefreshToken_HasExpectedIndexesAndRelationships()
    {
        var options = new DbContextOptionsBuilder<TerraCorrientesDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        using var dbContext = new TerraCorrientesDbContext(options);

        var entity = dbContext.Model.FindEntityType(typeof(RefreshToken));

        Assert.NotNull(entity);
        Assert.Contains(
            entity.GetIndexes(),
            index =>
                index.IsUnique && index.Properties.Single().Name == nameof(RefreshToken.TokenHash)
        );
        Assert.Contains(
            entity.GetForeignKeys(),
            foreignKey =>
                foreignKey.PrincipalEntityType.ClrType == typeof(ApplicationUser)
                && foreignKey.Properties.Single().Name == nameof(RefreshToken.UserId)
                && foreignKey.DeleteBehavior == DeleteBehavior.Cascade
        );
        Assert.Contains(
            entity.GetForeignKeys(),
            foreignKey =>
                foreignKey.PrincipalEntityType.ClrType == typeof(RefreshToken)
                && foreignKey.Properties.Single().Name == nameof(RefreshToken.ReplacedByTokenId)
                && foreignKey.DeleteBehavior == DeleteBehavior.Restrict
        );
    }
}
