const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function patchFile(relativePath, alreadyPatched, replacements) {
  const file = path.join(root, ...relativePath);
  if (!fs.existsSync(file)) {
    return;
  }

  let content = fs.readFileSync(file, 'utf8');
  if (alreadyPatched.test(content)) {
    return;
  }

  let changed = false;
  for (const [pattern, replacement] of replacements) {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(file, content);
    return;
  }

  throw new Error(`Could not apply Android C++ link patch to ${file}`);
}

patchFile(
  ['node_modules', 'react-native-worklets', 'android', 'CMakeLists.txt'],
  /fbjni::fbjni\s+c\+\+_shared/,
  [
    [
      /(target_link_libraries\(worklets\s+log\s+ReactAndroid::reactnative\s+ReactAndroid::jsi\s+fbjni::fbjni)(\s*\))/,
      '$1 c++_shared$2',
    ],
  ],
);

patchFile(
  ['node_modules', 'react-native-reanimated', 'android', 'CMakeLists.txt'],
  /fbjni::fbjni\s+c\+\+_shared\s+android/,
  [[/(fbjni::fbjni\s+)android/, '$1c++_shared\n  android']],
);

patchFile(
  ['node_modules', 'react-native', 'ReactAndroid', 'cmake-utils', 'ReactNative-application.cmake'],
  /target_link_libraries\(common_flags\s+INTERFACE\s+c\+\+_shared\)/,
  [
    [
      /(target_link_libraries\(\$\{CMAKE_PROJECT_NAME\}[\s\S]*?reactnative\s+# prefab ready\s*)(\))/,
      '$1        c++_shared\n$2',
    ],
    [
      /(target_compile_options\(common_flags\s+INTERFACE\s+\$\{folly_FLAGS\}\))/,
      '$1\ntarget_link_libraries(common_flags INTERFACE c++_shared)',
    ],
  ],
);

patchFile(
  ['node_modules', 'react-native-gesture-handler', 'android', 'src', 'main', 'jni', 'CMakeLists.txt'],
  /fbjni::fbjni\s+c\+\+_shared/,
  [[/(fbjni::fbjni\s*)(\))/, '$1  c++_shared\n$2']],
);

patchFile(
  ['node_modules', 'react-native-screens', 'android', 'src', 'main', 'jni', 'CMakeLists.txt'],
  /fbjni::fbjni\s+c\+\+_shared/,
  [[/(fbjni::fbjni\s*)(\))/, '$1    c++_shared\n  $2']],
);

patchFile(
  ['node_modules', 'react-native-screens', 'android', 'CMakeLists.txt'],
  /fbjni::fbjni\s+c\+\+_shared\s+android[\s\S]*ReactAndroid::react_render_observers_events\s+fbjni::fbjni\s+c\+\+_shared\s+android[\s\S]*ReactAndroid::jsi\s+c\+\+_shared\s+android/,
  [
    [/(fbjni::fbjni\s*)android/g, '$1            c++_shared\n            android'],
    [/(ReactAndroid::jsi\s*)android/, '$1        c++_shared\n        android'],
  ],
);

patchFile(
  ['node_modules', 'react-native-svg', 'android', 'src', 'main', 'jni', 'CMakeLists.txt'],
  /ReactAndroid::jsi\s+c\+\+_shared[\s\S]*fbjni\s+c\+\+_shared/,
  [
    [/(ReactAndroid::jsi\s*)(\))/, '$1    c++_shared\n  $2'],
    [/(fbjni\s*)(\))/, '$1  c++_shared\n$2'],
  ],
);

patchFile(
  ['node_modules', 'react-native-safe-area-context', 'android', 'src', 'main', 'jni', 'CMakeLists.txt'],
  /reactnative\s+c\+\+_shared/,
  [[/(reactnative\s*)(\))/, '$1          c++_shared\n  $2']],
);
