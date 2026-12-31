// Public-facing descriptions only. Never infer market availability from the engineering stage.
export const STAGES = ['In development', 'Controlled demonstration'] as const;
export type PortfolioStage = typeof STAGES[number];
export type Brand = { kind: 'image'; src: string };
export type Initiative = Readonly<{
  id: string; name: string; sector: string; stage: PortfolioStage; description: string;
  focus: string; brand: Brand;
}>;
const image = (file: string): Brand => ({ kind: 'image', src: '/brand/portfolio/' + file });
export const initiatives: readonly Initiative[] = [
  {id:'fido',name:'Fido',sector:'Legal technology',stage:'Controlled demonstration',description:'AI-native law practice workflows, connecting client intake, matter management, billing and delivery.',focus:'More connected, accountable legal operations.',brand:image('fido.png')},
  {id:'cybergents',name:'Cybergents',sector:'AI security & governance',stage:'In development',description:'An agent identity and governance layer for policy enforcement, scope, approvals and auditable actions.',focus:'Clear accountability for intelligent systems.',brand:image('cybergents.svg')},
  {id:'assurapay',name:'AssuraPay',sector:'Payment assurance',stage:'Controlled demonstration',description:'Evidence-based fulfillment verification, independent approvals and controlled settlement workflows.',focus:'Trust and transparency across commercial agreements.',brand:image('assurapay.png')},
  {id:'ziplogistics',name:'Ziplogistics',sector:'Last-mile delivery',stage:'In development',description:'A local delivery network designed to connect merchants, customers and couriers through coordinated operations.',focus:'Efficient delivery built around local demand.',brand:image('ziplogistics.svg')},
  {id:'revstax',name:'RevStaX',sector:'Revenue operations',stage:'In development',description:'A workflow platform focused on revenue operations, coordinated execution and business performance.',focus:'A clearer view of revenue execution.',brand:image('revstax.svg')},
];
export function portfolioStep(index: number, direction: -1 | 1, length = initiatives.length): number {
  return Math.max(0, Math.min(length - 1, index + direction));
}
