#!/usr/bin/env python3
"""
Backend API Testing for Contract Management Platform
Tests all CRUD operations and lifecycle transitions
"""

import requests
import json
import uuid
from datetime import datetime
import sys



class ContractManagementTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        self.created_blueprint_id = None
        self.created_contract_id = None
        self.test_results = {
            'blueprint_crud': {'passed': 0, 'failed': 0, 'errors': []},
            'contract_crud': {'passed': 0, 'failed': 0, 'errors': []},
            'lifecycle_transitions': {'passed': 0, 'failed': 0, 'errors': []},
            'stats_api': {'passed': 0, 'failed': 0, 'errors': []}
        }

    def log_result(self, category, test_name, success, error_msg=None):
        """Log test result"""
        if success:
            self.test_results[category]['passed'] += 1
            print(f"✅ {test_name}")
        else:
            self.test_results[category]['failed'] += 1
            self.test_results[category]['errors'].append(f"{test_name}: {error_msg}")
            print(f"❌ {test_name}: {error_msg}")

    def test_blueprint_crud(self):
        """Test Blueprint CRUD operations"""
        print("\n=== Testing Blueprint CRUD APIs ===")
        
        # Test 1: Create Blueprint
        try:
            blueprint_data = {
                "name": "Employment Contract Template",
                "description": "Standard employment contract with signature fields",
                "fields": [
                    {
                        "type": "text",
                        "label": "Employee Name",
                        "required": True,
                        "position": {"x": 0, "y": 0}
                    },
                    {
                        "type": "date",
                        "label": "Start Date",
                        "required": True,
                        "position": {"x": 0, "y": 60}
                    },
                    {
                        "type": "signature",
                        "label": "Employee Signature",
                        "required": True,
                        "position": {"x": 0, "y": 120}
                    },
                    {
                        "type": "checkbox",
                        "label": "Agrees to Terms",
                        "required": True,
                        "position": {"x": 0, "y": 180}
                    }
                ]
            }
            
            response = self.session.post(f"{BASE_URL}/blueprints", json=blueprint_data)
            if response.status_code == 201:
                blueprint = response.json()
                self.created_blueprint_id = blueprint['id']
                self.log_result('blueprint_crud', 'Create Blueprint', True)
            else:
                self.log_result('blueprint_crud', 'Create Blueprint', False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result('blueprint_crud', 'Create Blueprint', False, str(e))

        # Test 2: List Blueprints
        try:
            response = self.session.get(f"{BASE_URL}/blueprints")
            if response.status_code == 200:
                blueprints = response.json()
                if isinstance(blueprints, list):
                    self.log_result('blueprint_crud', 'List Blueprints', True)
                else:
                    self.log_result('blueprint_crud', 'List Blueprints', False, "Response is not a list")
            else:
                self.log_result('blueprint_crud', 'List Blueprints', False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result('blueprint_crud', 'List Blueprints', False, str(e))

        # Test 3: Get Single Blueprint
        if self.created_blueprint_id:
            try:
                response = self.session.get(f"{BASE_URL}/blueprints/{self.created_blueprint_id}")
                if response.status_code == 200:
                    blueprint = response.json()
                    if blueprint.get('id') == self.created_blueprint_id:
                        self.log_result('blueprint_crud', 'Get Single Blueprint', True)
                    else:
                        self.log_result('blueprint_crud', 'Get Single Blueprint', False, "Blueprint ID mismatch")
                else:
                    self.log_result('blueprint_crud', 'Get Single Blueprint', False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result('blueprint_crud', 'Get Single Blueprint', False, str(e))

        # Test 4: Update Blueprint (should work when no contracts exist)
        if self.created_blueprint_id:
            try:
                update_data = {
                    "name": "Updated Employment Contract Template",
                    "description": "Updated description"
                }
                response = self.session.put(f"{BASE_URL}/blueprints/{self.created_blueprint_id}", json=update_data)
                if response.status_code == 200:
                    self.log_result('blueprint_crud', 'Update Blueprint (no contracts)', True)
                else:
                    self.log_result('blueprint_crud', 'Update Blueprint (no contracts)', False, f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_result('blueprint_crud', 'Update Blueprint (no contracts)', False, str(e))

    def test_contract_crud(self):
        """Test Contract CRUD operations"""
        print("\n=== Testing Contract CRUD APIs ===")
        
        if not self.created_blueprint_id:
            print("❌ Cannot test contracts without blueprint ID")
            return

        # Test 1: Create Contract
        try:
            contract_data = {
                "name": "John Doe Employment Contract",
                "blueprintId": self.created_blueprint_id,
                "fieldValues": {
                    # We'll get field IDs from the blueprint first
                }
            }
            
            # Get blueprint to get field IDs
            blueprint_response = self.session.get(f"{BASE_URL}/blueprints/{self.created_blueprint_id}")
            if blueprint_response.status_code == 200:
                blueprint = blueprint_response.json()
                field_values = {}
                for field in blueprint['fields']:
                    if field['type'] == 'text':
                        field_values[field['id']] = "John Doe"
                    elif field['type'] == 'date':
                        field_values[field['id']] = "2024-01-15"
                    elif field['type'] == 'checkbox':
                        field_values[field['id']] = True
                    elif field['type'] == 'signature':
                        field_values[field['id']] = "John Doe Signature"
                
                contract_data['fieldValues'] = field_values
            
            response = self.session.post(f"{BASE_URL}/contracts", json=contract_data)
            if response.status_code == 201:
                contract = response.json()
                self.created_contract_id = contract['id']
                if contract['status'] == 'created':
                    self.log_result('contract_crud', 'Create Contract', True)
                else:
                    self.log_result('contract_crud', 'Create Contract', False, f"Wrong initial status: {contract['status']}")
            else:
                self.log_result('contract_crud', 'Create Contract', False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_result('contract_crud', 'Create Contract', False, str(e))

        # Test 2: List Contracts
        try:
            response = self.session.get(f"{BASE_URL}/contracts")
            if response.status_code == 200:
                contracts = response.json()
                if isinstance(contracts, list):
                    self.log_result('contract_crud', 'List Contracts', True)
                else:
                    self.log_result('contract_crud', 'List Contracts', False, "Response is not a list")
            else:
                self.log_result('contract_crud', 'List Contracts', False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result('contract_crud', 'List Contracts', False, str(e))

        # Test 3: List Contracts with Filters
        try:
            # Test status filter
            response = self.session.get(f"{BASE_URL}/contracts?status=created")
            if response.status_code == 200:
                self.log_result('contract_crud', 'List Contracts (status filter)', True)
            else:
                self.log_result('contract_crud', 'List Contracts (status filter)', False, f"Status: {response.status_code}")
            
            # Test category filter
            response = self.session.get(f"{BASE_URL}/contracts?category=pending")
            if response.status_code == 200:
                self.log_result('contract_crud', 'List Contracts (category filter)', True)
            else:
                self.log_result('contract_crud', 'List Contracts (category filter)', False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result('contract_crud', 'List Contracts (filters)', False, str(e))

        # Test 4: Get Single Contract
        if self.created_contract_id:
            try:
                response = self.session.get(f"{BASE_URL}/contracts/{self.created_contract_id}")
                if response.status_code == 200:
                    contract = response.json()
                    if contract.get('id') == self.created_contract_id:
                        self.log_result('contract_crud', 'Get Single Contract', True)
                    else:
                        self.log_result('contract_crud', 'Get Single Contract', False, "Contract ID mismatch")
                else:
                    self.log_result('contract_crud', 'Get Single Contract', False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result('contract_crud', 'Get Single Contract', False, str(e))

        # Test 5: Update Contract Field Values
        if self.created_contract_id:
            try:
                # Get contract to get field structure
                contract_response = self.session.get(f"{BASE_URL}/contracts/{self.created_contract_id}")
                if contract_response.status_code == 200:
                    contract = contract_response.json()
                    field_values = {}
                    for field in contract['fields']:
                        if field['type'] == 'text':
                            field_values[field['id']] = "Jane Doe Updated"
                    
                    update_data = {"fieldValues": field_values}
                    response = self.session.put(f"{BASE_URL}/contracts/{self.created_contract_id}", json=update_data)
                    if response.status_code == 200:
                        self.log_result('contract_crud', 'Update Contract Fields', True)
                    else:
                        self.log_result('contract_crud', 'Update Contract Fields', False, f"Status: {response.status_code}, Response: {response.text}")
                else:
                    self.log_result('contract_crud', 'Update Contract Fields', False, "Could not get contract for update")
            except Exception as e:
                self.log_result('contract_crud', 'Update Contract Fields', False, str(e))

    def test_lifecycle_transitions(self):
        """Test Contract Lifecycle Transitions"""
        print("\n=== Testing Contract Lifecycle Transitions ===")
        
        if not self.created_contract_id:
            print("❌ Cannot test transitions without contract ID")
            return

        # Test Valid Transitions
        valid_transitions = [
            ('created', 'approved', 'Contract approved for sending'),
            ('approved', 'sent', 'Contract sent to client'),
            ('sent', 'signed', 'Contract signed by client'),
            ('signed', 'locked', 'Contract locked and finalized')
        ]

        current_status = 'created'
        for from_status, to_status, note in valid_transitions:
            try:
                transition_data = {
                    "newStatus": to_status,
                    "note": note
                }
                response = self.session.post(f"{BASE_URL}/contracts/{self.created_contract_id}/transition", json=transition_data)
                if response.status_code == 200:
                    contract = response.json()
                    if contract['status'] == to_status:
                        self.log_result('lifecycle_transitions', f'Transition {from_status} → {to_status}', True)
                        current_status = to_status
                    else:
                        self.log_result('lifecycle_transitions', f'Transition {from_status} → {to_status}', False, f"Status not updated correctly: {contract['status']}")
                else:
                    self.log_result('lifecycle_transitions', f'Transition {from_status} → {to_status}', False, f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_result('lifecycle_transitions', f'Transition {from_status} → {to_status}', False, str(e))

        # Test Invalid Transitions (should fail)
        # Create a new contract for invalid transition tests
        try:
            contract_data = {
                "name": "Test Contract for Invalid Transitions",
                "blueprintId": self.created_blueprint_id
            }
            response = self.session.post(f"{BASE_URL}/contracts", json=contract_data)
            if response.status_code == 201:
                test_contract_id = response.json()['id']
                
                invalid_transitions = [
                    ('created', 'sent', 'Should fail - cannot go directly from created to sent'),
                    ('created', 'signed', 'Should fail - cannot go directly from created to signed'),
                    ('created', 'locked', 'Should fail - cannot go directly from created to locked')
                ]
                
                for from_status, to_status, note in invalid_transitions:
                    try:
                        transition_data = {
                            "newStatus": to_status,
                            "note": note
                        }
                        response = self.session.post(f"{BASE_URL}/contracts/{test_contract_id}/transition", json=transition_data)
                        if response.status_code == 400:
                            self.log_result('lifecycle_transitions', f'Invalid Transition {from_status} → {to_status} (should fail)', True)
                        else:
                            self.log_result('lifecycle_transitions', f'Invalid Transition {from_status} → {to_status} (should fail)', False, f"Expected 400, got {response.status_code}")
                    except Exception as e:
                        self.log_result('lifecycle_transitions', f'Invalid Transition {from_status} → {to_status} (should fail)', False, str(e))
        except Exception as e:
            self.log_result('lifecycle_transitions', 'Setup for Invalid Transitions', False, str(e))

        # Test Immutable Contract Modification (locked contract should not be modifiable)
        if current_status == 'locked':
            try:
                update_data = {"name": "Should not be allowed"}
                response = self.session.put(f"{BASE_URL}/contracts/{self.created_contract_id}", json=update_data)
                if response.status_code == 400:
                    self.log_result('lifecycle_transitions', 'Locked Contract Immutability', True)
                else:
                    self.log_result('lifecycle_transitions', 'Locked Contract Immutability', False, f"Expected 400, got {response.status_code}")
            except Exception as e:
                self.log_result('lifecycle_transitions', 'Locked Contract Immutability', False, str(e))

    def test_blueprint_protection(self):
        """Test that blueprints with contracts cannot be modified/deleted"""
        print("\n=== Testing Blueprint Protection ===")
        
        if not self.created_blueprint_id:
            print("❌ Cannot test blueprint protection without blueprint ID")
            return

        # Test Update Blueprint with Existing Contracts (should fail)
        try:
            update_data = {
                "name": "Should not be allowed to update",
                "description": "This should fail"
            }
            response = self.session.put(f"{BASE_URL}/blueprints/{self.created_blueprint_id}", json=update_data)
            if response.status_code == 400:
                self.log_result('blueprint_crud', 'Update Blueprint (with contracts - should fail)', True)
            else:
                self.log_result('blueprint_crud', 'Update Blueprint (with contracts - should fail)', False, f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_result('blueprint_crud', 'Update Blueprint (with contracts - should fail)', False, str(e))

        # Test Delete Blueprint with Existing Contracts (should fail)
        try:
            response = self.session.delete(f"{BASE_URL}/blueprints/{self.created_blueprint_id}")
            if response.status_code == 400:
                self.log_result('blueprint_crud', 'Delete Blueprint (with contracts - should fail)', True)
            else:
                self.log_result('blueprint_crud', 'Delete Blueprint (with contracts - should fail)', False, f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_result('blueprint_crud', 'Delete Blueprint (with contracts - should fail)', False, str(e))

    def test_stats_api(self):
        """Test Dashboard Stats API"""
        print("\n=== Testing Stats API ===")
        
        try:
            response = self.session.get(f"{BASE_URL}/stats")
            if response.status_code == 200:
                stats = response.json()
                required_fields = ['totalContracts', 'totalBlueprints', 'byStatus', 'byCategory']
                if all(field in stats for field in required_fields):
                    self.log_result('stats_api', 'Get Dashboard Stats', True)
                else:
                    missing = [f for f in required_fields if f not in stats]
                    self.log_result('stats_api', 'Get Dashboard Stats', False, f"Missing fields: {missing}")
            else:
                self.log_result('stats_api', 'Get Dashboard Stats', False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result('stats_api', 'Get Dashboard Stats', False, str(e))

    def test_contract_deletion(self):
        """Test Contract Deletion (only allowed for 'created' status)"""
        print("\n=== Testing Contract Deletion ===")
        
        # Create a contract in 'created' status for deletion test
        try:
            contract_data = {
                "name": "Contract for Deletion Test",
                "blueprintId": self.created_blueprint_id
            }
            response = self.session.post(f"{BASE_URL}/contracts", json=contract_data)
            if response.status_code == 201:
                delete_contract_id = response.json()['id']
                
                # Test deletion of 'created' contract (should work)
                response = self.session.delete(f"{BASE_URL}/contracts/{delete_contract_id}")
                if response.status_code == 200:
                    self.log_result('contract_crud', 'Delete Contract (created status)', True)
                else:
                    self.log_result('contract_crud', 'Delete Contract (created status)', False, f"Status: {response.status_code}")
            else:
                self.log_result('contract_crud', 'Setup for Contract Deletion', False, f"Could not create test contract")
        except Exception as e:
            self.log_result('contract_crud', 'Delete Contract (created status)', False, str(e))

        # Test deletion of non-created contract (should fail)
        if self.created_contract_id:
            try:
                response = self.session.delete(f"{BASE_URL}/contracts/{self.created_contract_id}")
                if response.status_code == 400:
                    self.log_result('contract_crud', 'Delete Contract (non-created status - should fail)', True)
                else:
                    self.log_result('contract_crud', 'Delete Contract (non-created status - should fail)', False, f"Expected 400, got {response.status_code}")
            except Exception as e:
                self.log_result('contract_crud', 'Delete Contract (non-created status - should fail)', False, str(e))

    def run_all_tests(self):
        """Run all tests in sequence"""
        print(f"🚀 Starting Contract Management Platform Backend API Tests")
        print(f"📍 Base URL: {BASE_URL}")
        print(f"⏰ Test started at: {datetime.now().isoformat()}")
        
        # Run tests in logical order
        self.test_blueprint_crud()
        self.test_contract_crud()
        self.test_lifecycle_transitions()
        self.test_blueprint_protection()
        self.test_contract_deletion()
        self.test_stats_api()
        
        # Print summary
        self.print_summary()

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("📊 TEST SUMMARY")
        print("="*60)
        
        total_passed = 0
        total_failed = 0
        
        for category, results in self.test_results.items():
            passed = results['passed']
            failed = results['failed']
            total_passed += passed
            total_failed += failed
            
            status = "✅ PASS" if failed == 0 else "❌ FAIL"
            print(f"{category.upper().replace('_', ' ')}: {status} ({passed} passed, {failed} failed)")
            
            if results['errors']:
                for error in results['errors']:
                    print(f"  ❌ {error}")
        
        print("-" * 60)
        overall_status = "✅ ALL TESTS PASSED" if total_failed == 0 else f"❌ {total_failed} TESTS FAILED"
        print(f"OVERALL: {overall_status} ({total_passed} passed, {total_failed} failed)")
        print("="*60)
        
        return total_failed == 0

if __name__ == "__main__":
    tester = ContractManagementTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)