// Public-facing descriptions only. Never infer market availability from the engineering stage.
export const STAGES = ['Exploration', 'In development', 'Controlled demonstration'] as const;
export type PortfolioStage = typeof STAGES[number];
export type Brand = { kind: 'image'; src: string } | { kind: 'native'; mark: 'foodify' | 'boss' | 'medlink' } | { kind: 'text' };
export type Initiative = Readonly<{
  id: string; name: string; sector: string; stage: PortfolioStage; description: string;
  focus: string; brand: Brand;
}>;
const image = (file: string): Brand => ({ kind: 'image', src: '/brand/portfolio/' + file });
const parentBrand: Brand = { kind: 'image', src: '/brand/refresh-v2/eduradius-symbol.svg' };
export const initiatives: readonly Initiative[] = [
  {id:'fido',name:'Fido',sector:'Legal technology',stage:'Controlled demonstration',description:'AI-native law practice workflows, connecting client intake, matter management, billing and delivery.',focus:'More connected, accountable legal operations.',brand:image('fido.png')},
  {id:'cybergents',name:'Cybergents',sector:'AI security & governance',stage:'In development',description:'An agent identity and governance layer for policy enforcement, scope, approvals and auditable actions.',focus:'Clear accountability for intelligent systems.',brand:image('cybergents.svg')},
  {id:'ziplogistics',name:'Ziplogistics / RelayGrid',sector:'Last-mile delivery',stage:'In development',description:'A local delivery network designed to connect merchants, customers and couriers through coordinated operations.',focus:'Efficient delivery built around local demand.',brand:image('ziplogistics.svg')},
  {id:'assurapay',name:'AssuraPay',sector:'Payment assurance',stage:'Controlled demonstration',description:'Evidence-based fulfillment verification, independent approvals and controlled settlement workflows.',focus:'Trust and transparency across commercial agreements.',brand:image('assurapay.png')},
  {id:'i-way',name:'I-WAY',sector:'Transportation & fleet',stage:'In development',description:'AI-native transportation workflows for drivers, carriers, fleet teams and operations administrators.',focus:'Coordinated decisions across the transport lifecycle.',brand:image('i-way.svg')},
  {id:'revstax',name:'RevStaX',sector:'Revenue operations',stage:'In development',description:'A workflow platform focused on revenue operations, coordinated execution and business performance.',focus:'A clearer view of revenue execution.',brand:image('revstax.svg')},
  {id:'foodify',name:'Foodify AI',sector:'Food access & social impact',stage:'Controlled demonstration',description:'A human-centered food access initiative connecting communities, institutions, sponsors and merchants.',focus:'Food access first, with voluntary participation.',brand:{kind:'native',mark:'foodify'}},
  {id:'gold-rush',name:'Gold Rush: Africa Legends',sector:'Gaming & virtual economy',stage:'In development',description:'A cooperative economic strategy experience exploring mining, trade, manufacturing and fictional regional development.',focus:'Learning economic interdependence through play.',brand:{kind:'text'}},
  {id:'boss',name:'BOSS',sector:'Enterprise automation',stage:'In development',description:'A governed AI business operating system for orchestrating workflows and digital workforces.',focus:'Intelligent operations with human oversight.',brand:{kind:'native',mark:'boss'}},
  {id:'portledger',name:'PortLedger',sector:'Trade & revenue assurance',stage:'Exploration',description:'An initiative exploring port revenue reconciliation and operational transparency across trade workflows.',focus:'Better visibility into revenue and reconciliation.',brand:{kind:'text'}},
  {id:'teensurance',name:'Teensurance',sector:'Driver education & mobility',stage:'In development',description:'A structured driver readiness and education experience focused on learning and safe decision-making.',focus:'Safety before speed.',brand:image('teensurance.svg')},
  {id:'medlink',name:'MedLink',sector:'Healthcare access',stage:'In development',description:'An initiative designed to improve medication discovery and coordination of access across healthcare participants.',focus:'A more connected medication access journey.',brand:{kind:'native',mark:'medlink'}},
  {id:'planora',name:'Planora / CleanBooks',sector:'Business operations',stage:'In development',description:'Business operations and accounting workflows designed to support structured financial execution.',focus:'Clarity and control in financial workflows.',brand:image('planora.svg')},
  {id:'kajola',name:'Kajola',sector:'Local commerce',stage:'In development',description:'A local marketplace initiative designed around merchants, buyers and commerce workflows.',focus:'Stronger local commerce connections.',brand:image('kajola.svg')},
  {id:'contracting-os',name:'EduRadius Contracting OS',sector:'Government procurement',stage:'In development',description:'An internal procurement workspace for opportunity qualification, proposal preparation and delivery coordination.',focus:'Organized, reviewable mission-aligned contracting.',brand:parentBrand},
  {id:'education',name:'EduRadius Education Platform',sector:'Education & talent',stage:'Exploration',description:'A concept for verified educator profiles, managed learning services and a curated education marketplace.',focus:'Connected and trustworthy learning opportunities.',brand:parentBrand},
];
export function portfolioStep(index: number, direction: -1 | 1, length = initiatives.length): number {
  return Math.max(0, Math.min(length - 1, index + direction));
}
