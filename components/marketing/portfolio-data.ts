// Public-facing descriptions only. Never infer market availability from the engineering stage.
export const STAGES = ['In development', 'Controlled demonstration'] as const;
export type PortfolioStage = typeof STAGES[number];
export type Brand = { kind: 'image'; src: string } | { kind: 'native'; mark: 'foodify' };
export type Initiative = Readonly<{
  id: string; name: string; sector: string; stage: PortfolioStage; description: string;
  focus: string; brand: Brand;
}>;
const image = (file: string): Brand => ({ kind: 'image', src: '/brand/portfolio/' + file });
export const initiatives: readonly Initiative[] = [
  {id:'fido',name:'Fido',sector:'Legal technology',stage:'Controlled demonstration',description:'AI-native law practice workflows, connecting client intake, matter management, billing and delivery.',focus:'More connected, accountable legal operations.',brand:image('fido.png')},
  {id:'cybergents',name:'Cybergents',sector:'AI security & governance',stage:'In development',description:'An agent identity and governance layer for policy enforcement, scope, approvals and auditable actions.',focus:'Clear accountability for intelligent systems.',brand:image('cybergents.svg')},
  {id:'assurapay',name:'AssuraPay',sector:'Payment assurance',stage:'Controlled demonstration',description:'Evidence-based fulfillment verification, independent approvals and controlled settlement workflows.',focus:'Trust and transparency across commercial agreements.',brand:image('assurapay.png')},
  {id:'i-way',name:'I-WAY',sector:'Transportation & fleet',stage:'In development',description:'AI-native transportation workflows for drivers, carriers, fleet teams and operations administrators.',focus:'Coordinated decisions across the transport lifecycle.',brand:image('i-way.svg')},
  {id:'foodify',name:'Foodify AI',sector:'Food access & social impact',stage:'Controlled demonstration',description:'A human-centered food access initiative connecting communities, institutions, sponsors and merchants.',focus:'Food access first, with voluntary participation.',brand:{kind:'native',mark:'foodify'}},
];
export function portfolioStep(index: number, direction: -1 | 1, length = initiatives.length): number {
  return Math.max(0, Math.min(length - 1, index + direction));
}
