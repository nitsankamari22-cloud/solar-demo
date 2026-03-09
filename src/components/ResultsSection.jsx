import SolarMetrics from './SolarMetrics'
import ApprovalHistory from './ApprovalHistory'
import RegulatoryChatWindow from './RegulatoryChatWindow'
import LeadCaptureForm from './LeadCaptureForm'

export default function ResultsSection({ results, address, propertyType, roofArea, unknownArea }) {
  return (
    <div className="space-y-8">
      <SolarMetrics results={results} unknownArea={unknownArea} />
      <ApprovalHistory address={address} systemSize={results.rawSystemSizeKW} />
      <RegulatoryChatWindow
        address={address}
        propertyType={propertyType}
        systemSize={results.rawSystemSizeKW}
        roofArea={roofArea}
      />
      <LeadCaptureForm
        address={address}
        propertyType={propertyType}
        systemSize={results.systemSizeKW}
      />
    </div>
  )
}
