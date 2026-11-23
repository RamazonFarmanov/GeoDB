import { Component, OnInit, Input, OnDestroy, ChangeDetectorRef } from "@angular/core";
import { DateTime } from "luxon";

@Component({
    selector: "app-live-time",
    template: ` <div>
                    <p class="font-[Inter_Tight] font-normal text-[30px] text-black">{{currentDate}}</p>
                    <p class="font-[Inter_Tight] font-normal text-[30px] text-black">{{currentTime}}</p>
                </div>`
})
export class LiveTimeComponent implements OnInit, OnDestroy {
    @Input() timeInfo: string = "";
    currentTime: string = "";
    currentDate: string = "";
    intervalId: any;
    constructor(private cdr: ChangeDetectorRef){}

    ngOnInit() {
        let utc = "UTC" + this.timeInfo.charAt(29) + this.timeInfo.charAt(31);
        this.intervalId = setInterval(() => {
            const now = DateTime.now().setZone(utc);
            this.currentDate = now.toFormat('yyyy-MM-dd');
            this.currentTime = now.toFormat('HH:mm:ss');
            this.cdr.detectChanges();
        }, 1000);
    }

    ngOnDestroy() {
        clearInterval(this.intervalId);
    }
}