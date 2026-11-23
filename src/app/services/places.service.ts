import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { GEO_DB_API_URL, GEO_DB_HEADERS } from "./geoDbApi";
import { Observable, map } from "rxjs";
import { PlaceData } from "../view_models/place";

@Injectable({ providedIn: "root" })
export class PlaceService{
    headers = GEO_DB_HEADERS;
    constructor(private httpClient: HttpClient){}
    getPlaces(params: {types?: string, location?: string, radius?: number, distanceUnit?: string, countryIds?: string, excludedCountryIds?: string, timeZoneIds?: string, minPopulation?: number, maxPopulation?: number, namePrefix?: string, limit?: number, offset?: number, sort?: string}): Observable<PlaceData>{
        if(!params.limit) params.limit = 10;
        if(!params.offset) params.offset = 0;
        return this.httpClient.get(`${GEO_DB_API_URL}/places`, {params: params, headers: this.headers}).pipe(map((resp: any) => {
            let placeData = new PlaceData(resp.links, resp.data, resp.metadata);
            return placeData;
        }));
    }
}