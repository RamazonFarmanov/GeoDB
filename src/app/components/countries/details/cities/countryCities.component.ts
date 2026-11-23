import { Component } from "@angular/core";
import { Country } from "../../../../view_models/country";
import { City, CityData } from "../../../../view_models/city";
import { BehaviorSubject } from "rxjs";
import { CityService } from "../../../../services/cities.service";
import { DataSharingService } from "../../../../services/dataSharing.service";
import { DataList } from "../../../../sharedComponents/dataList/dataList.component";
import { AsyncPipe } from "@angular/common";
import { Router } from "@angular/router";
import { RequestLimiter } from "../../../../services/requestGuard.service";

@Component({
    selector: "cities-pg",
    standalone: true,
    imports: [DataList, AsyncPipe],
    templateUrl: "./countryCities.component.html"
})
export class CountryCitiesPage{
    country!: Country;
    keys: string[] = ["type", "city", "name", "longitude", "population"];
    cities$: BehaviorSubject<any[]> = new BehaviorSubject<any>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    constructor(private cityService: CityService, private requestLimiter: RequestLimiter, private dataSharing: DataSharingService, private router: Router){}
    ngOnInit(){
        this.dataSharing.dataCarrier$.subscribe({
            next: message => {
                if(message.toComponent == "cities"){
                    this.country = message.data.country;
                    this.cities$.next(message.data.cities.data);
                    this.totalCount$.next(message.data.cities.metadata.totalCount);
                }
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({toComponent: "countryDetail", fromComponent: "cities"});
    }
    getCities(params: {countryIds?: string, offset?: number, namePrefix?: string }) {
        params.countryIds = this.country.code;
        this.requestLimiter.enForQueue(this.cityService.getCities(params)).subscribe({
            next: cities => {
                this.cities$.next(cities.data);
                this.totalCount$.next(cities.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
    toCity(city: City){
        this.router.navigate([`/cities/${city.id}/places`]);
    }
}