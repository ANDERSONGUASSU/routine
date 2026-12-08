export const NATIVE_ALLOWLIST = [
  'dev.anderson.rotina',
  'com.android.systemui',
  'com.mi.android.globallauncher',
  'com.android.settings',
  'com.xiaomi.misettings',
  'com.android.phone',
  'com.android.server.telecom',
  'com.android.dialer',
  'com.google.android.dialer',
  'com.android.emergency',
  'com.google.android.permissioncontroller',
  'com.android.permissioncontroller',
  'com.android.packageinstaller',
  'com.google.android.packageinstaller',
  'com.miui.global.packageinstaller',
  'com.miui.securitycenter',
  'com.miui.securitycore',
  'com.lbe.security.miui',
  'com.google.android.inputmethod.latin',
  'com.sohu.inputmethod.sogou.xiaomi',
  'com.baidu.input_miui',
  'com.iflytek.inputmethod.miui',
] as const;

const ALLOWED = new Set<string>(NATIVE_ALLOWLIST);

export const OVERLAY_TRANSIENT = [
  'dev.anderson.rotina',
  'com.android.systemui',
  'com.google.android.permissioncontroller',
  'com.android.permissioncontroller',
  'com.android.packageinstaller',
  'com.google.android.packageinstaller',
  'com.miui.global.packageinstaller',
  'com.google.android.inputmethod.latin',
  'com.sohu.inputmethod.sogou.xiaomi',
  'com.baidu.input_miui',
  'com.iflytek.inputmethod.miui',
  'com.miui.securitycenter',
  'com.miui.securitycore',
  'com.lbe.security.miui',
  'com.android.phone',
  'com.android.server.telecom',
  'com.android.dialer',
  'com.google.android.dialer',
  'com.android.emergency',
] as const;

export function isNativeAllowed(packageName: string): boolean {
  return ALLOWED.has(packageName);
}
