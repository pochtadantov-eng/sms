import UIKit
import Capacitor

/// Registers app-local native plugins that are not in CapApp-SPM.
class MyViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SmsCommunicationPlugin())
    }
}
