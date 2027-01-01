package com.example.bakery

import android.app.Application
import com.example.bakery.server.BakeryServer

class BakeryApp : Application() {
    /** Far away in real life, so it outlives every screen. */
    val server by lazy { BakeryServer(PhoneStorage(this, "server")) }
}
