Feature: Login Suite

  @smoke @sanity @regression
  Scenario: Verify mobile login screen
    Given the AMDS application is launched
    Then the mobile number field should be displayed
    And the Get OTP button should be displayed

  @smoke @sanity @e2e @regression
  Scenario: Verify OTP and navigate to dashboard
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And six OTP input fields should be displayed
    And the Verify OTP button should be displayed
    When I submit the received OTP
    Then the login success message should be displayed
    And the Let's get started button should be displayed
    When I tap Let's get started
    Then the dashboard should show the service selection heading

  @sanity @regression
  Scenario: Require a mobile number before requesting an OTP
    Given the AMDS application is launched
    When I request OTP without entering a mobile number
    Then the required mobile number message should be displayed

  @sanity @regression
  Scenario: Reject a malformed mobile number
    Given the AMDS application is launched
    When I enter a malformed mobile number and request OTP
    Then the invalid mobile number message should be displayed

  @sanity @regression
  Scenario: Keep the OTP screen open when the OTP is incomplete
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    When I submit an incomplete OTP
    Then the OTP verification screen should be displayed

  @sanity @regression
  Scenario: Reject an incorrect OTP
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    When I submit an incorrect OTP
    Then the invalid OTP message should be displayed

  @e2e @regression
  Scenario: Resend OTP after the one-minute cooldown and complete login
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And the resend cooldown should be active
    And resending OTP should be unavailable before one minute
    When I wait for the one-minute resend cooldown
    Then resending OTP should be available
    When I request a new OTP
    Then the resend cooldown should be active
    When I submit the received OTP
    Then the login success message should be displayed
    And the Let's get started button should be displayed
    When I tap Let's get started
    Then the dashboard should show the service selection heading

  @sanity @regression
  Scenario: Edit the mobile number from the OTP page
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And the Edit mobile number option should be displayed
    When I choose to edit the mobile number
    Then the mobile number field should be displayed
    When I enter a random mobile number
    Then the mobile number field should show the changed number

  @smoke @sanity @e2e @regression
  Scenario: Verify email OTP login and navigate to dashboard
    Given the AMDS application is launched
    When I enter my registered email address and request OTP
    Then the OTP verification screen should be displayed
    And six OTP input fields should be displayed
    And the Verify OTP button should be displayed
    When I submit the received OTP
    Then the login success message should be displayed
    And the Let's get started button should be displayed
    When I tap Let's get started
    Then the dashboard should show the service selection heading

