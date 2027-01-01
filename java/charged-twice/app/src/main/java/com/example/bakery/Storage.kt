package com.example.bakery

import android.content.Context
import androidx.core.content.edit

/** Small values that are still there after the app was closed. */
interface Storage {
    fun get(name: String): String?

    /** Null removes the value. */
    fun put(name: String, value: String?)
}

class PhoneStorage(context: Context, file: String) : Storage {
    private val preferences = context.getSharedPreferences(file, Context.MODE_PRIVATE)

    override fun get(name: String): String? = preferences.getString(name, null)

    // Written before it returns, so it survives the app being closed right after.
    override fun put(name: String, value: String?) = preferences.edit(commit = true) { putString(name, value) }
}
