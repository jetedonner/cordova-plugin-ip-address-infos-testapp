# cordova-plugin-ip-address-infos-testapp
Cordova test app for the "cordova-plugin-ip-address-infos" plugin, which gets the device's current local IP address informations on Android and iOS.

## Custom-named iOS workspace

After adding the iOS platform, create a separately named Xcode project and workspace copy:

```sh
node rename-ios-project.js
```

Open `platforms/ios/Cordova-Plugin-IPAdress-Infos-TestApp.xcworkspace` in Xcode. The script leaves Cordova's original project in place, because Cordova iOS 8.x expects its generated `App.xcodeproj` and `App.xcworkspace` for Cordova CLI operations. After running `cordova prepare ios`, refresh the Xcode copy with:

```sh
node rename-ios-project.js --force
```

`--force` replaces only the script's custom-named project and workspace copies. Continue to use the Cordova CLI project for Cordova builds.

The custom workspace, project, and shared scheme use the requested name. The app target itself keeps the name from Cordova's generated project, and the device app's display name remains controlled by `<name>` in `config.xml`.
