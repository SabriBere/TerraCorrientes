using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories
{
    public class Repository<T> : IRepository<T>
        where T : class
    {
        protected readonly TerraCorrientesDbContext _context;
        protected readonly DbSet<T> _dbSet;

        public Repository(TerraCorrientesDbContext context)
        {
            _context = context;
            _dbSet = context.Set<T>();
        }

        public virtual async Task<T?> GetByIdAsync(Guid id)
        {
            return await _dbSet.FindAsync(id);
        }

        public virtual async Task<IReadOnlyList<T>> GetAllAsync()
        {
            return await _dbSet.ToListAsync();
        }

        public virtual async Task<IReadOnlyList<T>> FindAsync(Expression<Func<T, bool>> predicate)
        {
            return await _dbSet.Where(predicate).ToListAsync();
        }

        public virtual async Task AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
        }

        public virtual void Update(T entity)
        {
            _dbSet.Update(entity);
        }

        public virtual void Delete(T entity)
        {
            _dbSet.Remove(entity);
        }

        public virtual async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }
    }

    public class SoilUnitRepository : Repository<SoilUnit>, ISoilUnitRepository
    {
        public SoilUnitRepository(TerraCorrientesDbContext context)
            : base(context) { }

        public async Task<SoilUnit?> FindByCoordinatesAsync(double latitude, double longitude)
        {
            // Primero busca por bounding box rápido
            var candidate = await _dbSet.FirstOrDefaultAsync(u =>
                latitude >= u.MinLat
                && latitude <= u.MaxLat
                && longitude >= u.MinLon
                && longitude <= u.MaxLon
            );

            if (candidate != null)
            {
                return candidate;
            }

            // Fallback al suelo más cercano en la región de Corrientes
            return await _dbSet
                .OrderBy(u =>
                    Math.Pow(latitude - ((u.MinLat + u.MaxLat) / 2), 2)
                    + Math.Pow(longitude - ((u.MinLon + u.MaxLon) / 2), 2)
                )
                .FirstOrDefaultAsync();
        }

        public async Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync()
        {
            return await _dbSet.AsNoTracking().ToListAsync();
        }
    }

    public class ParcelRepository : Repository<Parcel>, IParcelRepository
    {
        public ParcelRepository(TerraCorrientesDbContext context)
            : base(context) { }

        public async Task<IReadOnlyList<Parcel>> GetByUserIdAsync(string userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(p => p.UserId == userId)
                .Include(p => p.Assessments)
                    .ThenInclude(a => a.DominantSoilUnit)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<Parcel?> GetWithAssessmentAsync(Guid id)
        {
            return await _dbSet
                .Include(p => p.Assessments)
                    .ThenInclude(a => a.DominantSoilUnit)
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == id);
        }
    }
}
