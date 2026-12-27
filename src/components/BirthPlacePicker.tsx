import React from 'react';
import { MapPin } from 'lucide-react';
import {
  CHINA_REGIONS,
  buildDisplayName,
  type BirthPlaceValue,
} from '../shared/chinaRegions';

interface BirthPlacePickerProps {
  value: BirthPlaceValue;
  onChange: (next: BirthPlaceValue) => void;
  label?: string;
}

/**
 * 省 / 市 / 区三级联动出生地选择器（自动带出精准经纬度与时区）
 */
export const BirthPlacePicker: React.FC<BirthPlacePickerProps> = ({
  value,
  onChange,
  label = '出生地点（省 / 市 / 区）',
}) => {
  const currentProvince =
    CHINA_REGIONS.find((p) => p.name === value.province) ?? CHINA_REGIONS[0];
  const currentCity =
    currentProvince.cities.find((c) => c.name === value.city) ??
    currentProvince.cities[0];
  const districtOptions =
    currentCity.districts && currentCity.districts.length > 0
      ? ['市区', ...currentCity.districts]
      : ['市区'];

  const handleProvinceChange = (provName: string) => {
    const prov = CHINA_REGIONS.find((p) => p.name === provName) ?? CHINA_REGIONS[0];
    const firstCity = prov.cities[0];
    const firstDist = firstCity.districts?.[0] ?? '市区';
    onChange({
      province: prov.name,
      city: firstCity.name,
      district: firstDist,
      lat: firstCity.lat,
      lon: firstCity.lon,
      tzOffset: firstCity.tzOffset ?? 8,
      displayName: buildDisplayName(prov.name, firstCity.name, firstDist),
    });
  };

  const handleCityChange = (cityName: string) => {
    const city =
      currentProvince.cities.find((c) => c.name === cityName) ??
      currentProvince.cities[0];
    const firstDist = city.districts?.[0] ?? '市区';
    onChange({
      province: currentProvince.name,
      city: city.name,
      district: firstDist,
      lat: city.lat,
      lon: city.lon,
      tzOffset: city.tzOffset ?? 8,
      displayName: buildDisplayName(currentProvince.name, city.name, firstDist),
    });
  };

  const handleDistrictChange = (distName: string) => {
    onChange({
      ...value,
      district: distName,
      displayName: buildDisplayName(currentProvince.name, currentCity.name, distName),
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-stone-400">
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#C8A96E]" />
          {label}
        </span>
        <span className="text-[10px] text-stone-500 tabular-nums">
          {value.lat >= 0 ? `${value.lat.toFixed(1)}°N` : `${Math.abs(value.lat).toFixed(1)}°S`},{' '}
          {value.lon >= 0 ? `${value.lon.toFixed(1)}°E` : `${Math.abs(value.lon).toFixed(1)}°W`}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {/* 省 / 直辖市 */}
        <select
          value={currentProvince.name}
          onChange={(e) => handleProvinceChange(e.target.value)}
          aria-label="选择省份"
          className="w-full min-w-0 bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-1.5 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
        >
          {CHINA_REGIONS.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>

        {/* 市 / 州 */}
        <select
          value={currentCity.name}
          onChange={(e) => handleCityChange(e.target.value)}
          aria-label="选择城市"
          className="w-full min-w-0 bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-1.5 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
        >
          {currentProvince.cities.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        {/* 区 / 县 */}
        <select
          value={districtOptions.includes(value.district) ? value.district : '市区'}
          onChange={(e) => handleDistrictChange(e.target.value)}
          aria-label="选择区县"
          className="w-full min-w-0 bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-1.5 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
        >
          {districtOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
