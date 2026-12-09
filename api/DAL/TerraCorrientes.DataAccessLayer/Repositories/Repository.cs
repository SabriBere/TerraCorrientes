using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories;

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

    public async Task<IReadOnlyList<SoilUnit>> FindCandidatesByCoordinatesAsync(
        double latitude,
        double longitude
    )
    {
        return await _dbSet
            .AsNoTracking()
            .Where(u =>
                latitude >= u.MinLat
                && latitude <= u.MaxLat
                && longitude >= u.MinLon
                && longitude <= u.MaxLon
            )
            .OrderBy(u => u.Symbol)
            .ToListAsync();
    }

    public async Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync()
    {
        return await _dbSet.AsNoTracking().OrderBy(u => u.Symbol).ToListAsync();
    }
}

public class ParcelRepository : Repository<Parcel>, IParcelRepository
{
    public ParcelRepository(TerraCorrientesDbContext context)
        : base(context) { }

    public async Task<(IReadOnlyList<Parcel> Items, int TotalCount)> GetPagedByUserIdAsync(
        string userId,
        int page,
        int pageSize,
        string? search
    )
    {
        var query = _dbSet
            .AsNoTracking()
            .Where(p => p.UserId == userId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var normalizedSearch = search.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(normalizedSearch)
                || (p.Department != null && p.Department.ToLower().Contains(normalizedSearch))
                || (p.CadastralId != null && p.CadastralId.ToLower().Contains(normalizedSearch))
                || (
                    p.NearbyReference != null
                    && p.NearbyReference.ToLower().Contains(normalizedSearch)
                )
            );
        }

        var totalCount = await query.CountAsync();
        var items = await query
            .Include(p => p.Assessments)
                .ThenInclude(a => a.DominantSoilUnit)
            .OrderByDescending(p => p.CreatedAt)
            .ThenBy(p => p.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Parcel?> GetWithAssessmentAsync(Guid id)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(p => p.Assessments)
                .ThenInclude(a => a.DominantSoilUnit)
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<Parcel?> GetTrackedWithAssessmentAsync(Guid id)
    {
        return await _dbSet
            .Include(p => p.Assessments)
                .ThenInclude(a => a.DominantSoilUnit)
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task AddAssessmentAsync(ParcelAssessment assessment)
    {
        await _context.ParcelAssessments.AddAsync(assessment);
    }
}
