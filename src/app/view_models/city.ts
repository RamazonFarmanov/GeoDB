class City{
    constructor(
        public id: number,
        public wikiDataId: string,
        public type: string,
        public name: string,
        public latitude: number,
        public longitude: number,
        public population: number,
        public city?: string,
        public country?: string,
        public countryCode?: string,
        public region?: string,
        public regionCode?: string,
        public elevationMeters?: number,
        public timezone?: string
    ){}
}
class CityData{
    constructor(
        public links: any[],
        public data: City[],
        public metadata: any
    ){}
}

export{ City, CityData };