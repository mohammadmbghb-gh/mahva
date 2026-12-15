from django.contrib import admin
from .models import Address, OTPCode, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('phone', 'full_name', 'email', 'skin_type', 'is_staff', 'is_active')
    search_fields = ('phone', 'full_name', 'email')
    list_filter = ('skin_type', 'is_staff', 'is_active')


admin.site.register(Address)
admin.site.register(OTPCode)
