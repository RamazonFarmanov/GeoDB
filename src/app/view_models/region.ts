class Region{
    constructor(public countryCode: string,
        public fipsCode: string,
        public isoCode: string,
        public name: string,
        public wikiDataId: string,
        public capital?: string
    ){}
}
class RegionData{
    constructor(public links: any[],
        public data: Region[],
        public metadata: any
    ){}
}
export { Region, RegionData };