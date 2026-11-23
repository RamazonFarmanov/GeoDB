import { ChangeDetectorRef, Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterOutlet } from "@angular/router";
import { switchMap, tap, filter } from "rxjs";
import { CountryService } from "../../../../../services/countries.service";
import { DataSharingService } from "../../../../../services/dataSharing.service";
import { Region } from "../../../../../view_models/region";
import { DivisionData } from "../../../../../view_models/division";
import { CityData } from "../../../../../view_models/city";
import { RequestLimiter } from "../../../../../services/requestGuard.service";

@Component({
    selector: "region-details",
    standalone: true,
    imports: [CommonModule, RouterOutlet],
    templateUrl: './regionDetail.component.html'
})
export class RegionDetails {
    countryCode!: string;
    countryName!: string;
    regionCode!: string;
    region!: Region;
    divisions!: DivisionData;
    cities!: CityData;
    activeTab!: number;
    constructor(private countryService: CountryService, private cdr: ChangeDetectorRef, private activatedRoute: ActivatedRoute, private router: Router, private dataSharing: DataSharingService, private requestLimiter: RequestLimiter) { }
    ngOnInit() {
        this.activatedRoute.params.subscribe(params => {
            this.countryCode = params["code"];
            this.regionCode = params["regionCode"];
            this.requestLimiter.enForQueue(this.countryService.getCountryRegionDetails(this.countryCode, this.regionCode)).subscribe({
                next: region => {
                    this.region = region;
                    this.cdr.detectChanges();
                }
            });
        });
        this.activatedRoute.queryParams.subscribe(params => {
            this.countryName = params["countryName"];
        });
        this.activatedRoute.firstChild?.url.subscribe(url => {
            const path = url.map(segment => segment.path).join("/");
            if (path === "divisions") {
                this.getDivisions();
                this.activeTab = 1;
            }
            else if (path === "cities") {
                this.getCities();
                this.activeTab = 2;
            }
            else if (path == "places") {
                this.getPlaces();
                this.activeTab = 3;
            }
        });
    }
    toDivisions() {
        if(this.divisions === undefined) this.getDivisions();
        this.router.navigate(["divisions"], { relativeTo: this.activatedRoute, queryParams: { countryName: this.countryName } });
        this.activeTab = 1;
    }
    getDivisions() {
        this.requestLimiter.enForQueue(this.countryService.getRegionDivisions(this.countryCode, this.regionCode, {})).pipe(
            tap(divisionDetail => {
                this.divisions = divisionDetail;
            }),
            switchMap(() => this.dataSharing.readiness$),
            filter(receivedData => receivedData.toComponent == "regionDetail" && receivedData.fromComponent == "divisions"),
            tap(() => {
                this.dataSharing.emitDataTransportation({ toComponent: "divisions", fromComponent: "regionDetail", data: this.divisions });
            })
        ).subscribe();
    }
    toCities() {
        if(this.cities === undefined) this.getCities()
        this.router.navigate(["cities"], { relativeTo: this.activatedRoute, queryParams: { countryName: this.countryName } });
        this.activeTab = 2;
    }
    getCities(){
        this.requestLimiter.enForQueue(this.countryService.getRegionCities(this.countryCode, this.regionCode, {})).pipe(
            tap(citiesData => {
                this.cities = citiesData;
            }),
            switchMap(() => this.dataSharing.readiness$),
            filter(receivedData => receivedData.toComponent == "regionDetail" && receivedData.fromComponent == "cities"),
            tap(() => {
                this.dataSharing.emitDataTransportation({ toComponent: "cities", fromComponent: "regionDetail", data: this.cities });
            })
        ).subscribe();
    }
    // _getCities() {
    //     setTimeout(() => {
    //         this.countryService.getRegionCities(this.countryCode, this.regionCode, {}).subscribe({
    //             next: divisionDetail => {
    //                 this.cities = divisionDetail;
    //                 this.cdr.detectChanges();
    //                 this.dataSharing.readiness$.subscribe({
    //                     next: receivedData => {
    //                         if (receivedData.toComponent == "regionDetail" && receivedData.fromComponent == "cities") {
    //                             this.dataSharing.emitDataTransportation({ toComponent: "cities", fromComponent: "regionDetail", data: this.cities });
    //                         }
    //                     }
    //                 });
    //             },
    //             error: err => console.log(err)
    //         });
    //     }, 1500);
    // }
    toPlaces() {
        this.activeTab = 3;
    }
    getPlaces() {}
    toCountry() {
        this.router.navigate([`/countries/${this.countryCode}/regions`]);
    }
}