Feature: Dashboard Suite

  Background:
    Given the AMDS application opens with saved sign-in
    Then the dashboard should show the service selection heading

  @dashboard @sanity @e2e @regression
  Scenario: Open Test Vehicle and view Connect VCI
    When I open Test Vehicle from the dashboard
    Then the Connect VCI screen should be displayed

  @dashboard @sanity @e2e @regression
  Scenario: Open Report and check Quick Report availability
    When I open Report from the dashboard
    Then the Report screen should be displayed
    And the Quick Report option should be displayed

  @dashboard @sanity @e2e @regression
  Scenario: Open Support from the dashboard
    When I open Support from the dashboard
    Then the Support screen should be displayed

  @dashboard @sanity @e2e @regression
  Scenario: Open Tutorials from the dashboard
    When I open Tutorials from the dashboard
    Then the Tutorials screen should be displayed
