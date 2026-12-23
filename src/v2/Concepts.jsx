// v1's interactive concept maps and key terms, unchanged.
import { VPCDiagram } from './diagrams/VPCDiagram.jsx'
import { IAMDiagram } from './diagrams/IAMDiagram.jsx'
import { ComputeDiagram } from './diagrams/ComputeDiagram.jsx'
import { StorageDiagram } from './diagrams/StorageDiagram.jsx'
import { DatabasesDiagram } from './diagrams/DatabasesDiagram.jsx'
import { HADiagram } from './diagrams/HADiagram.jsx'
import { MessagingDiagram } from './diagrams/MessagingDiagram.jsx'
import { CostDiagram } from './diagrams/CostDiagram.jsx'
import { AIConceptsDiagram } from './diagrams/AIConceptsDiagram.jsx'
import { GenAIDiagram } from './diagrams/GenAIDiagram.jsx'
import { AWSAIServicesDiagram } from './diagrams/AWSAIServicesDiagram.jsx'
import { ResponsibleAIDiagram } from './diagrams/ResponsibleAIDiagram.jsx'
import { MLFundamentalsDiagram } from './diagrams/MLFundamentalsDiagram.jsx'
import { SecurityComplianceDiagram } from './diagrams/SecurityComplianceDiagram.jsx'
import { GlossaryTerms } from './diagrams/GlossaryTerms.jsx'

const MAPS = {
  vpc: VPCDiagram, iam: IAMDiagram, compute: ComputeDiagram, storage: StorageDiagram, databases: DatabasesDiagram,
  ha: HADiagram, messaging: MessagingDiagram, cost: CostDiagram,
  'ai-concepts': AIConceptsDiagram, 'gen-ai': GenAIDiagram, 'aws-ai-services': AWSAIServicesDiagram,
  'responsible-ai': ResponsibleAIDiagram, 'ml-fundamentals': MLFundamentalsDiagram, 'security-compliance': SecurityComplianceDiagram,
}
export default function Concepts({ slug }) {
  const Map = MAPS[slug]
  return <div className="concepts"><Map /><GlossaryTerms domainSlug={slug} /></div>
}
