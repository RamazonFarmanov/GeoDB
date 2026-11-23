import { ChangeDetectorRef, Component } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { AsyncPipe } from "@angular/common";
import { BehaviorSubject } from "rxjs";
import { CountryService } from "../../../../../../services/countries.service";
import { DataSharingService } from "../../../../../../services/dataSharing.service";
import { DataList } from "../../../../../../sharedComponents/dataList/dataList.component";
import { RequestLimiter } from "../../../../../../services/requestGuard.service";

@Component({
    selector: "divisions-pg",
    standalone: true,
    imports: [DataList, AsyncPipe],
    templateUrl: "./divisions.component.html"
})
export class DivisionsPage{
    countryCode!: string;
    regionCode!: string;
    divisions$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["name"];
    constructor(private activatedRoute: ActivatedRoute, private countryService: CountryService, private dataSharing: DataSharingService, private requestLimiter: RequestLimiter){}
    ngOnInit(){
        this.activatedRoute.params.subscribe(params => {
            this.countryCode = params["code"];
        });
        this.dataSharing.dataCarrier$.subscribe({
            next: receivedData => {
                if(receivedData.toComponent === "divisions" && receivedData.fromComponent === "regionDetail"){
                    this.divisions$.next(receivedData.data.data);
                    this.totalCount$.next(receivedData.data.metadata.totalCount);
                }
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({toComponent: "regionDetail", fromComponent: "divisions"});
    }
    getDivisions(params: {offset: number, namePrefix: string}){
        this.requestLimiter.enForQueue(this.countryService.getRegionDivisions(this.countryCode, this.regionCode, params)).subscribe({
            next: divisionData => {
                this.divisions$.next(divisionData.data);
                this.totalCount$.next(divisionData.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
    toLocation(params: {}){

    }
}