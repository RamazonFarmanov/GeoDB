import { ChangeDetectorRef, Component } from "@angular/core";
import { CountryService } from "../../../../../../services/countries.service";
import { ActivatedRoute, Router } from "@angular/router";
import { DataSharingService } from "../../../../../../services/dataSharing.service";
import { BehaviorSubject } from "rxjs";
import { DataList } from "../../../../../../sharedComponents/dataList/dataList.component";
import { AsyncPipe } from "@angular/common";
import { City } from "../../../../../../view_models/city";
import { RequestLimiter } from "../../../../../../services/requestGuard.service";

@Component({
    selector: "region-cities-pg",
    standalone: true,
    imports: [DataList, AsyncPipe],
    templateUrl: "./regionCities.component.html"
})
export class RegionCities {
    countryCode!: string;
    regionCode!: string;
    cities$: BehaviorSubject<any[]> = new BehaviorSubject<any>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["type", "city", "name", "longitude", "population"];
    constructor(private router: Router, private countryService: CountryService, private activatedRoute: ActivatedRoute, private dataSharing: DataSharingService, private requestLimiter: RequestLimiter) { }
    ngOnInit() {
        this.activatedRoute.parent?.params.subscribe(params => {
            this.countryCode = params["code"];
            this.regionCode = params["regionCode"];
        });
        this.dataSharing.dataCarrier$.subscribe({
            next: citiesData => {
                if (citiesData.toComponent == "cities" && citiesData.fromComponent == "regionDetail") {
                    this.cities$.next(citiesData.data.data);
                    this.totalCount$.next(citiesData.data.metadata.totalCount);
                }
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({ toComponent: "regionDetail", fromComponent: "cities" });
    }
    getCities(params: { offset: number, namePrefix: string }) {
        this.requestLimiter.enForQueue(this.countryService.getRegionCities(this.countryCode, this.regionCode, params)).subscribe({
            next: citiesData => {
                this.cities$.next(citiesData.data);
                this.totalCount$.next(citiesData.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
    toCity(city: City) {
        this.router.navigate([`/cities/${city.id}/places`]);
    }
}