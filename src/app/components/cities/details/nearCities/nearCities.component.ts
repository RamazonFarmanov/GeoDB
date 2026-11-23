import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { AsyncPipe, CommonModule } from "@angular/common";
import { BehaviorSubject, filter, switchMap, tap } from "rxjs";
import { DataList } from "../../../../sharedComponents/dataList/dataList.component";
import { DistanceFilter } from "../../../../sharedComponents/distanceFilter/distanceFilter.component";
import { CityService } from "../../../../services/cities.service";
import { DataSharingService } from "../../../../services/dataSharing.service";
import { RequestLimiter } from "../../../../services/requestGuard.service";
import { City } from "../../../../view_models/city";

@Component({
    selector: "near-cities",
    standalone: true,
    imports: [DataList, AsyncPipe, CommonModule, DistanceFilter],
    templateUrl: "./nearCities.component.html"
})
export class NearCities{
    requestParams = {
        offset: 0,
        namePrefix: "",
        radius: 50,
        distanceUnit: "KM"
    }
    cityId!: number;
    showFilter: boolean = false;
    cities$: BehaviorSubject<City[]> = new BehaviorSubject<City[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["type", "city", "name", "longitude", "population"];
    constructor(private cityService: CityService, private dataSharing: DataSharingService, private requestLimiter: RequestLimiter, private router: Router){}
    ngOnInit(){
        this.dataSharing.dataCarrier$.pipe(
            filter(receivedData => receivedData.toComponent === "nearCities" && receivedData.fromComponent === "cityDetail"),
            tap(receivedData => this.cityId = (<City>receivedData.data).id),
            switchMap(() => this.requestLimiter.enForQueue(this.cityService.getNearCities(this.cityId, this.requestParams))),
            tap(citiesData => {
                this.cities$.next(citiesData.data);
                this.totalCount$.next(citiesData.metadata.totalCount);
            })
        ).subscribe({
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({toComponent: "cityDetail", fromComponent: "nearCities"});
    }
    getCities(params?: {offset: number, namePrefix: string}){
        if(params !== undefined){
            this.requestParams.offset = params.offset;
            this.requestParams.namePrefix = params.namePrefix;
        }
        this.requestLimiter.enForQueue(this.cityService.getNearCities(this.cityId, this.requestParams)).subscribe({
            next: citiesData => {
                this.cities$.next(citiesData.data);
                this.totalCount$.next(citiesData.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
    getFilterData(radius: number){
        this.requestParams.radius = radius;
        this.showFilter = false;
        this.getCities();
    }
    toCityDetails(city: City) {
        this.router.navigate([`/cities/${city.id}`]);
    }
}