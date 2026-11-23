class Division{
    constructor(
        public id: number,
        public wikiDataId: string,
        public name: string,
        public latitude: number,
        public longitude: number,
        public population: number
    ){}
}
class DivisionData{
    constructor(
        public links: any[],
        public data: Division[],
        public metadata: any
    ){}
}
export { Division, DivisionData }; 