import UIKit
import Capacitor

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

// Trackrr's bundled shell has no remote server URL or arbitrary native commands.
class TrackrrViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TrackrrNativePlugin())
        webView?.scrollView.bounces = false
        webView?.scrollView.showsVerticalScrollIndicator = false
        webView?.scrollView.showsHorizontalScrollIndicator = false
        webView?.allowsBackForwardNavigationGestures = false
    }
}

@objc(TrackrrNativePlugin)
public class TrackrrNativePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TrackrrNativePlugin"
    public let jsName = "TrackrrNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setIcon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAppearance", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "exportText", returnType: CAPPluginReturnPromise)
    ]
    @objc func setIcon(_ call: CAPPluginCall) {
        let names = ["classic": "Classic", "forest": "Forest", "midnight": "Midnight", "ember": "Ember"]
        let name = call.getString("name") ?? "iris"
        guard name == "iris" || names[name] != nil else { call.reject("Unknown icon"); return }
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { call.reject("Alternate icons unavailable"); return }
            let target = names[name]
            if UIApplication.shared.alternateIconName == target { call.resolve(); return }
            UIApplication.shared.setAlternateIconName(target) { error in
                if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
            }
        }
    }
    @objc func setAppearance(_ call: CAPPluginCall) {
        let dark = call.getBool("dark") ?? true
        DispatchQueue.main.async {
            self.bridge?.viewController?.overrideUserInterfaceStyle = dark ? .dark : .light
            self.bridge?.viewController?.setNeedsStatusBarAppearanceUpdate()
            call.resolve()
        }
    }
    @objc func haptic(_ call: CAPPluginCall) {
        DispatchQueue.main.async { UIImpactFeedbackGenerator(style: .light).impactOccurred(); call.resolve() }
    }
    @objc func exportText(_ call: CAPPluginCall) {
        guard let text = call.getString("text"), text.utf8.count <= 20_000_000,
              let name = call.getString("name"), !name.isEmpty,
              name == (name as NSString).lastPathComponent else { call.reject("Invalid export"); return }
        DispatchQueue.main.async {
            guard let controller = self.bridge?.viewController else { call.reject("No view controller"); return }
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
            do {
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                let file = folder.appendingPathComponent(name)
                try text.write(to: file, atomically: true, encoding: .utf8)
                let share = UIActivityViewController(activityItems: [file], applicationActivities: nil)
                share.popoverPresentationController?.sourceView = controller.view
                share.popoverPresentationController?.sourceRect = CGRect(x: controller.view.bounds.midX, y: controller.view.bounds.midY, width: 1, height: 1)
                share.completionWithItemsHandler = { _, completed, _, error in
                    try? FileManager.default.removeItem(at: folder)
                    if let error = error { call.reject(error.localizedDescription) } else { call.resolve(["completed": completed]) }
                }
                controller.present(share, animated: true)
            } catch { try? FileManager.default.removeItem(at: folder); call.reject(error.localizedDescription) }
        }
    }
}
