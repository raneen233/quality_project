import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-11 | Admin bookings | page shows the headings and all five sidebar links with Logout
try {
	U.openFresh('/managebooking')
	U.waitShow(U.xp("//h5[normalize-space()='Bookings Management']"))
	U.waitShow(U.xp("//h4[normalize-space()='All Bookings']"))
	def links = [['/dashboard', 'Dashboard'], ['/manageusers', 'Users'], ['/managebooking', 'Bookings'],
		['/managepickup', 'Pickups'], ['/managedevices', 'Devices']]
	links.each { link ->
		U.waitShow(U.xp("//aside//a[@href='" + link[0] + "'][contains(normalize-space(.),'" + link[1] + "')]"))
	}
	U.waitShow(U.LOGOUT_LINK)
	U.shot('S3-KAT-11')
} finally {
	U.closeAndCleanup()
}
