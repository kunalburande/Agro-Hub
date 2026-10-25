#!/usr/bin/env python3
"""
Test runner script for AgroHub backend.
Run this script to execute all tests with coverage reporting.
"""

import subprocess
import sys
import os

def run_tests():
    """Run all tests with coverage."""
    print("Running AgroHub Backend Tests...")
    print("=" * 50)
    
    # Change to backend directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Run pytest with coverage
    cmd = [
        sys.executable, '-m', 'pytest',
        '--cov=.',
        '--cov-report=term-missing',
        '--cov-report=html',
        '--cov-report=xml',
        '--verbose'
    ]
    
    try:
        if hasattr(sys.stdout, 'reconfigure'):
            sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    try:
        result = subprocess.run(cmd, check=True)
        print("\n" + "=" * 50)
        print("[SUCCESS] All tests passed!")
        print("[INFO] Coverage reports generated:")
        print("   - HTML: htmlcov/index.html")
        print("   - XML: coverage.xml")
        return result.returncode
    except subprocess.CalledProcessError as e:
        print(f"\n[FAILURE] Tests failed with exit code: {e.returncode}")
        return e.returncode

def run_specific_test(test_path):
    """Run specific test file or directory."""
    print(f"Running specific test: {test_path}")
    print("=" * 50)
    
    cmd = [
        sys.executable, '-m', 'pytest',
        test_path,
        '--verbose'
    ]
    
    try:
        result = subprocess.run(cmd, check=True)
        return result.returncode
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Test failed with exit code: {e.returncode}")
        return e.returncode

if __name__ == '__main__':
    if len(sys.argv) > 1:
        # Run specific test
        test_path = sys.argv[1]
        sys.exit(run_specific_test(test_path))
    else:
        # Run all tests
        sys.exit(run_tests())