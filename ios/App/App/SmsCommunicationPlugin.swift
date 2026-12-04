import Foundation
import Capacitor
import Intents
import UserNotifications
import UIKit

/// Schedules local notifications as iOS Communication Notifications
/// (large contact avatar + small app-icon badge), matching Messages layout.
@objc(SmsCommunicationPlugin)
public class SmsCommunicationPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SmsCommunicationPlugin"
    public let jsName = "SmsCommunication"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "schedule", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermissions", returnType: CAPPluginReturnPromise),
    ]

    @objc func checkPermissions(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            let status: String
            switch settings.authorizationStatus {
            case .authorized, .provisional, .ephemeral:
                status = "granted"
            case .denied:
                status = "denied"
            case .notDetermined:
                status = "prompt"
            @unknown default:
                status = "prompt"
            }
            call.resolve(["display": status])
        }
    }

    @objc func requestPermissions(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            call.resolve(["display": granted ? "granted" : "denied"])
        }
    }

    @objc func schedule(_ call: CAPPluginCall) {
        guard let title = call.getString("title"), !title.isEmpty else {
            call.reject("title is required")
            return
        }
        guard let body = call.getString("body"), !body.isEmpty else {
            call.reject("body is required")
            return
        }

        let delaySeconds = max(call.getDouble("delaySeconds") ?? 1, 1)
        let notificationId = call.getString("id") ?? UUID().uuidString

        UNUserNotificationCenter.current().getNotificationSettings { settings in
            guard settings.authorizationStatus == .authorized
                || settings.authorizationStatus == .provisional
                || settings.authorizationStatus == .ephemeral
            else {
                call.reject("Notification permission not granted")
                return
            }

            let content = self.makeCommunicationContent(title: title, body: body)
            let trigger = UNTimeIntervalNotificationTrigger(
                timeInterval: delaySeconds,
                repeats: false
            )
            let request = UNNotificationRequest(
                identifier: notificationId,
                content: content,
                trigger: trigger
            )

            UNUserNotificationCenter.current().add(request) { error in
                if let error {
                    call.reject("Failed to schedule: \(error.localizedDescription)")
                    return
                }
                call.resolve([
                    "id": notificationId,
                    "communication": true,
                ])
            }
        }
    }

    private func makeCommunicationContent(title: String, body: String) -> UNNotificationContent {
        let base = UNMutableNotificationContent()
        base.title = title
        base.body = body
        base.sound = .default
        base.threadIdentifier = "sms-\(title)"

        let handle = INPersonHandle(value: title, type: .unknown)
        let avatar = Self.contactAvatarImage()
        let sender = INPerson(
            personHandle: handle,
            nameComponents: nil,
            displayName: title,
            image: avatar,
            contactIdentifier: nil,
            customIdentifier: title,
            isMe: false,
            suggestionType: .none
        )

        let intent = INSendMessageIntent(
            recipients: nil,
            outgoingMessageType: .outgoingMessageText,
            content: body,
            speakableGroupName: nil,
            conversationIdentifier: "sms-\(title)",
            serviceName: nil,
            sender: sender,
            attachments: nil
        )
        intent.setImage(avatar, forParameterNamed: \.sender)

        let interaction = INInteraction(intent: intent, response: nil)
        interaction.direction = .incoming
        interaction.donate(completion: nil)

        do {
            return try base.updating(from: intent)
        } catch {
            return base
        }
    }

    private static func contactAvatarImage() -> INImage {
        if let ui = UIImage(named: "ContactAvatar") {
            return INImage(uiImage: ui)
        }
        return INImage(uiImage: renderDefaultAvatar())
    }

    private static func renderDefaultAvatar() -> UIImage {
        let size = CGSize(width: 180, height: 180)
        let renderer = UIGraphicsImageRenderer(size: size)
        return renderer.image { _ in
            let rect = CGRect(origin: .zero, size: size)
            UIColor(red: 0.78, green: 0.78, blue: 0.8, alpha: 1).setFill()
            UIBezierPath(ovalIn: rect).fill()

            UIColor.white.setFill()
            let head = CGRect(x: 55, y: 38, width: 70, height: 70)
            UIBezierPath(ovalIn: head).fill()

            let shoulders = UIBezierPath(
                ovalIn: CGRect(x: 20, y: 118, width: 140, height: 100)
            )
            shoulders.fill()
        }
    }
}
