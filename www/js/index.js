/**
    Licensed to the Apache Software Foundation (ASF) under one
    or more contributor license agreements.  See the NOTICE file
    distributed with this work for additional information
    regarding copyright ownership.  The ASF licenses this file
    to you under the Apache License, Version 2.0 (the
    "License"); you may not use this file except in compliance
    with the License.  You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing,
    software distributed under the License is distributed on an
    "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
    KIND, either express or implied.  See the License for the
    specific language governing permissions and limitations
    under the License.
*/

// Wait for the deviceready event before using any of Cordova's device APIs.
// See https://cordova.apache.org/docs/en/latest/cordova/events/events.html#deviceready
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    
    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    document.getElementById('deviceready').classList.add('ready');

    document.getElementById('cmdGetInfos').addEventListener('click', function() {
        document.getElementById('divInfos').innerHTML = "HELLO DIV";

        try {
            // cordova.plugins.ipAddress.getIpAddress(
            //     function (info) {
            //         console.log(info);
            //         const ipAddresses = info.wlanAddresses;
            //         if(ipAddresses) {
            //             var sHtml = '<ul>';
            //             for (let index = 0; index < ipAddresses.length; index++) {
            //                 const ipAddress = ipAddresses[index];
            //                 let sInfo = 'IPv4: ' + ipAddress.ipv4 + (ipAddress.ipv6 != null ? ' IPv6: ' + ipAddress.ipv6 : '') + ' Interface: ' + ipAddress.interface;
            //                 sHtml += '<li>' + sInfo + '</li>';
            //                 console.log(sInfo);
            //             }
            //             sHtml += '</ul>';
            //             document.getElementById('divInfos').innerHTML = "<h3>Device IP Addresses:</h3>" + sHtml;
            //         }
            //     },
            //     function (err) {
            //         console.error('IP lookup failed:', err);
            //     }
            // );
            cordova.plugins.ipAddress.getIpAddress(
                function (info) {
                    console.log('Raw info:', info);
                    try {
                        let ipAddresses = info && info.wlanAddresses;
                        if (typeof ipAddresses === 'string') {
                            ipAddresses = JSON.parse(ipAddresses);
                        }

                        const divInfos = document.getElementById('divInfos');
                        if (!divInfos) return;

                        if (Array.isArray(ipAddresses) && ipAddresses.length > 0) {
                            let sHtml = '<ul>';
                            for (let index = 0; index < ipAddresses.length; index++) {
                                const ipAddress = ipAddresses[index] || {};
                                const sInfo =
                                    'IPv4: ' + (ipAddress.ipv4 ?? 'n/a') +
                                    (ipAddress.ipv6 ? ' IPv6: ' + ipAddress.ipv6 : '') +
                                    ' Interface: ' + (ipAddress.interface ?? 'n/a');
                                sHtml += '<li>' + sInfo + '</li>';
                                console.log(sInfo);
                            }
                            sHtml += '</ul>';
                            divInfos.innerHTML = '<h3>Device IP Addresses:</h3>' + sHtml;
                        } else {
                            divInfos.innerHTML = '<p>No IP addresses found.</p>';
                        }
                    } catch (parseErr) {
                        console.error('Failed to render IP addresses:', parseErr);
                        const divInfos = document.getElementById('divInfos');
                        if (divInfos) {
                            divInfos.textContent = 'Error rendering IP info: ' + parseErr.message;
                        }
                    }
                },
                function (err) {
                    console.error('IP lookup failed:', err);
                }
            );
        } catch (e) {
            console.error('cordova.require failed:', e);
        }
    });
}
