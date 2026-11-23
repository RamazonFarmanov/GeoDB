import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonModule, AsyncPipe } from "@angular/common";
import { BehaviorSubject } from "rxjs";
import { CountryService } from "../../../../services/countries.service";
import { DataSharingService } from "../../../../services/dataSharing.service";
import { Country } from "../../../../view_models/country";
import { DataList } from "../../../../sharedComponents/dataList/dataList.component";
import { Region } from "../../../../view_models/region";
import { RequestLimiter } from "../../../../services/requestGuard.service";

@Component({
    selector: "regions-pg",
    standalone: true,
    imports: [CommonModule, DataList, AsyncPipe],
    templateUrl: './regions.component.html'
})
export class RegionsPage {
    country!: Country;
    keys: string[] = ["countryCode", "fipsCode", "isoCode", "name", "wikiDataId"];
    regions$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    constructor(private activatedRoute: ActivatedRoute, private countryService: CountryService, private requesLimiter: RequestLimiter, private dataSharing: DataSharingService, private router: Router ) { }
    ngOnInit() {
        this.dataSharing.dataCarrier$.subscribe({
            next: message => {
                if(message.toComponent == "regions"){
                    this.country = message.data.country;
                    this.regions$.next(message.data.regions.data);
                    this.totalCount$.next(message.data.regions.metadata.totalCount);
                }
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({toComponent: "countryDetail", fromComponent: "regions"});
    }
    getRegions(params: {offset?: number, namePrefix?: string }) {
        this.requesLimiter.enForQueue(this.countryService.getCountryRegions(this.country.code, params)).subscribe({
            next: regions => {
                this.regions$.next(regions.data);
                this.totalCount$.next(regions.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
    toRegion(region: Region){
        this.router.navigate([`${region.isoCode ? region.isoCode : region.fipsCode}/divisions`], { queryParams: {countryName: this.country.name}, relativeTo: this.activatedRoute});
    }
}