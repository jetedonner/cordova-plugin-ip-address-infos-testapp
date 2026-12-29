cd ..
cordova plugin remove cordova-plugin-ip-address-infos
cordova plugin add libs/cordova-plugin-ip-address-infos --link

# cordova prepare android
cordova build android
cordova run android