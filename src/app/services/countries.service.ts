import { HttpClient } from "@angular/common/http";
import { GEO_DB_API_URL, GEO_DB_HEADERS } from "./geoDbApi";
import { Injectable } from "@angular/core";
import { Observable, map, switchMap } from "rxjs";
import { Country, CountriesData } from "../view_models/country";
import { Region, RegionData } from "../view_models/region";
import { Division, DivisionData } from "../view_models/division";
import { CityData } from "../view_models/city";

@Injectable({providedIn: "root"})
export class CountryService{
    headers = GEO_DB_HEADERS;
    constructor(private httpClient: HttpClient){}
    getCountries(params: {currencyCode?: number, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<CountriesData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        console.log()
        return this.httpClient.get(`${GEO_DB_API_URL}/countries`, { params: params, headers: this.headers }).pipe(map((resp: any) => {
            let countriesData = new CountriesData(resp.links, resp.data, resp.metadata);
            return countriesData;
        }));
    }
    getCountryDetails(id: string): Observable<Country>{
        return this.httpClient.get(`${GEO_DB_API_URL}/countries/${id}`, { headers: this.headers }).pipe(map((resp:any) => {
            let country = resp.data;
            return new Country(country.code, country.name, country.currencyCodes, country.wikiDataId, country.capital, country.callingCode, country.flagImageUri, country.numRegions);
        }));
    }
    getCountryRegions(id: string, params: {namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<RegionData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        return this.httpClient.get(`${GEO_DB_API_URL}/countries/${id}/regions`, { params: params, headers: this.headers }).pipe(map((resp: any) => {
            let countriesData = new RegionData(resp.links, resp.data, resp.metadata);
            return countriesData;
        }));
    }
    getCountryRegionDetails(countryCode: string, regionCode: string): Observable<Region>{
        return this.httpClient.get(`${GEO_DB_API_URL}/countries/${countryCode}/regions/${regionCode}`, { headers: this.headers }).pipe(map((resp: any) => {
            let region = resp.data;
            return new Region(region.countryCode, region.fipsCode, region.isoCode, region.name, region.wikiDataId, region.capital);
        }));
    }
    getRegionDivisions(countryCode: string, regionCode: string, params: {minPopulation?: number, maxPopulation?: number, includeDeleted?: string, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<DivisionData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        return this.httpClient.get(`${GEO_DB_API_URL}/countries/${countryCode}/regions/${regionCode}/adminDivisions`, { headers: this.headers, params: params }).pipe(map((resp: any) => {
            let divisionsData = new DivisionData(resp.links, resp.data, resp.metadata);
            return divisionsData;
        }));
    }
    getRegionCities(countryCode: string, regionCode: string, params: {types?: string, timeZoneIds?: string, minPopulation?: number, maxPopulation?: number, includeDeleted?: string, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<CityData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        return this.httpClient.get(`${GEO_DB_API_URL}/countries/${countryCode}/regions/${regionCode}/cities`, {headers: this.headers, params: params}).pipe(map((resp: any) => {
            let citiesData = new CityData(resp.links, resp.data, resp.metadata);
            return citiesData;
        }));
    }
}