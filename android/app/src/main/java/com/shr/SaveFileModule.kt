package com.shr

import android.app.Activity
import android.content.Intent
import android.net.Uri
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileInputStream

class SaveFileModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private var pendingPromise: Promise? = null
  private var pendingSourcePath: String? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = "SaveFileModule"

  @ReactMethod
  fun saveFile(sourcePath: String, fileName: String, mimeType: String, promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Unable to open the file save picker.")
      return
    }

    if (pendingPromise != null) {
      promise.reject("SAVE_IN_PROGRESS", "Another file save is already in progress.")
      return
    }

    val file = File(sourcePath.removePrefix("file://"))
    if (!file.exists()) {
      promise.reject("FILE_NOT_FOUND", "The generated report file was not found.")
      return
    }

    pendingPromise = promise
    pendingSourcePath = file.absolutePath

    val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = mimeType
      putExtra(Intent.EXTRA_TITLE, fileName)
    }

    try {
      activity.startActivityForResult(intent, SAVE_FILE_REQUEST_CODE)
    } catch (error: Exception) {
      clearPending()
      promise.reject("SAVE_PICKER_FAILED", error.message, error)
    }
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != SAVE_FILE_REQUEST_CODE) return

    val promise = pendingPromise
    val sourcePath = pendingSourcePath
    clearPending()

    if (promise == null || sourcePath == null) return

    if (resultCode != Activity.RESULT_OK) {
      promise.resolve(null)
      return
    }

    val destinationUri: Uri? = data?.data
    if (destinationUri == null) {
      promise.reject("SAVE_CANCELLED", "No save location was selected.")
      return
    }

    try {
      FileInputStream(File(sourcePath)).use { input ->
        reactContext.contentResolver.openOutputStream(destinationUri)?.use { output ->
          input.copyTo(output)
        } ?: throw IllegalStateException("Unable to open the selected save location.")
      }
      promise.resolve(destinationUri.toString())
    } catch (error: Exception) {
      promise.reject("SAVE_FAILED", error.message, error)
    }
  }

  override fun onNewIntent(intent: Intent) = Unit

  private fun clearPending() {
    pendingPromise = null
    pendingSourcePath = null
  }

  companion object {
    private const val SAVE_FILE_REQUEST_CODE = 7941
  }
}
