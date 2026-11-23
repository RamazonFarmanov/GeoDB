import { ChangeDetectorRef, Component, EventEmitter, Input, Output, SimpleChanges } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";

@Component({
    selector: "data-list",
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule],
    templateUrl: './dataList.component.html'
})
export class DataList {
    @Input() items!: any[];
    @Input() keys: string[] = [];
    @Input() totalCount: number = 0;
    @Input() filtration: boolean = false;
    @Output() onSearch = new EventEmitter<any>();
    @Output() onDetails = new EventEmitter<any>();
    @Output() onPage = new EventEmitter<any>();
    @Output() onFilter = new EventEmitter<any>();
    pages!: number;
    currentPage: number = 1;
    prefix: FormControl = new FormControl("");
    constructor(private cdr: ChangeDetectorRef) { }
    ngOnChanges(changes: SimpleChanges) {
        if (changes["totalCount"]) {
            let totalCountVal: number = changes["totalCount"].currentValue;
            this.pages = Math.ceil(totalCountVal / 10);
            this.cdr.detectChanges();
        }
    }
    search() {
        this.currentPage = 1;
        this.onSearch.emit({ namePrefix: this.prefix.value });
    }
    openFilter(){
        this.onFilter.emit(true)
    }
    toDetails(item: any) {
        this.onDetails.emit(item);
    }
    toPage(page: number) {
        this.currentPage = page;
        this.onPage.emit({ offset: 10 * (page - 1), namePrefix: this.prefix.value });
    }
}