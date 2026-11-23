class Country{
    constructor(
        public code: string,
        public name: string,
        public currencyCodes?: [],
        public wikiDataId?: string,
        public capital?: string,
        public callingCode?: string,
        public flagImageUri?: string,
        public numRegions?: number,
        public selected: boolean = false
    ){}
}
class CountriesData{
    constructor(public links: any[],
        public data: Country[],
        public metadata: any
    ){}
}
export { Country, CountriesData }