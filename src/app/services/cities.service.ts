import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { GEO_DB_API_URL, GEO_DB_HEADERS } from "./geoDbApi";
import { Observable, map } from "rxjs";
import { City, CityData } from "../view_models/city";

@Injectable({ providedIn: "root" })
export class CityService{
    headers = GEO_DB_HEADERS;
    constructor(private httpClient: HttpClient){}
    getCities(params: {types?: string, location?: string, radius?: number, distanceUnit?: string, countryIds?: string, excludedCountryIds?: string, timeZoneIds?: string, minPopulation?: number, maxPopulation?: number, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<CityData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        return this.httpClient.get(`${GEO_DB_API_URL}/cities`, {params: params, headers: this.headers}).pipe(map((resp: any) => {
            let cityData = new CityData(resp.links, resp.data, resp.metadata);
            return cityData;
        }));
    }
    getCity(id: number): Observable<City>{
        return this.httpClient.get(`${GEO_DB_API_URL}/cities/${id}`, {headers: this.headers}).pipe(map((resp: any) => {
            let city = resp.data;
            return new City(
                city.id,
                city.wikiDataId,
                city.type, 
                city.name,
                city.latitude,
                city.longitude,
                city.population,
                city.city,
                city.country,
                city.countryCode,
                city.region,
                city.regionCode,
                city.elevationMeters,
                city.timezone);
        }));
    }
    getCityTime(id: number): Observable<string>{
        return this.httpClient.get(`${GEO_DB_API_URL}/cities/${id}/dateTime`, {headers: this.headers}).pipe(map((resp: any) => {
            return resp.data;
        }));
    }
    getNearCities(id: number, params: {types?: string, radius?: number, distanceUnit?: string, countryIds?: string, excludedCountryIds?: string, timeZoneIds?: string, minPopulation?: number, maxPopulation?: number, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<CityData>{
        return this.httpClient.get(`${GEO_DB_API_URL}/cities/${id}/nearbyCities`, {headers: this.headers, params: params}).pipe(map((resp: any) => {
            let nearCities = new CityData(resp.links, resp.data, resp.metadata);
            return nearCities;
        }))
    }
}