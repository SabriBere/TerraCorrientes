using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Mappers.Parcels;

public static class ParcelPatchMapper
{
    public static void Apply(Parcel parcel, PatchParcelDto dto)
    {
        if (dto.Name is not null)
        {
            parcel.Name = dto.Name.Trim();
        }
        if (dto.CadastralId is not null)
        {
            parcel.CadastralId = dto.CadastralId.Trim();
        }
        if (dto.Latitude.HasValue)
        {
            parcel.Latitude = dto.Latitude.Value;
        }
        if (dto.Longitude.HasValue)
        {
            parcel.Longitude = dto.Longitude.Value;
        }
        if (dto.AreaHectares.HasValue)
        {
            parcel.AreaHectares = dto.AreaHectares.Value;
        }
        if (dto.BoundaryGeoJson is not null)
        {
            parcel.BoundaryGeoJson = dto.BoundaryGeoJson;
        }
        if (dto.Department is not null)
        {
            parcel.Department = dto.Department.Trim();
        }
        if (dto.NearbyReference is not null)
        {
            parcel.NearbyReference = dto.NearbyReference.Trim();
        }
        if (dto.CurrentUse.HasValue)
        {
            parcel.CurrentUse = dto.CurrentUse.Value;
        }
        if (dto.AnalysisReason.HasValue)
        {
            parcel.AnalysisReason = dto.AnalysisReason.Value;
        }
        if (dto.AccessType.HasValue)
        {
            parcel.AccessType = dto.AccessType.Value;
        }
        if (dto.FloodHistory.HasValue)
        {
            parcel.FloodHistory = dto.FloodHistory.Value;
        }
        if (dto.WaterSources is not null)
        {
            parcel.WaterSources = dto.WaterSources.ToList();
        }
        if (dto.ExistingInfrastructure is not null)
        {
            parcel.ExistingInfrastructure = dto.ExistingInfrastructure.ToList();
        }
        if (dto.Purpose.HasValue)
        {
            parcel.Purpose = dto.Purpose.Value;
        }
        if (dto.Access.HasValue)
        {
            parcel.Access = dto.Access.Value;
        }
        if (dto.Water.HasValue)
        {
            parcel.Water = dto.Water.Value;
        }
        if (dto.Infrastructure.HasValue)
        {
            parcel.Infrastructure = dto.Infrastructure.Value;
        }
        if (dto.Flooding.HasValue)
        {
            parcel.Flooding = dto.Flooding.Value;
        }
        if (dto.Notes is not null)
        {
            parcel.Notes = dto.Notes.Trim();
        }
    }
}
